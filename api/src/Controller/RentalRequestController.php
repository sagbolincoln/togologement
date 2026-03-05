<?php

namespace App\Controller;

use App\Entity\Contract;
use App\Entity\Property;
use App\Entity\RentalRequest;
use App\Service\ContractPdfGenerator;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Annotation\Route;

class RentalRequestController extends AbstractController
{
    public function __construct(
        private EntityManagerInterface $em,
        private ContractPdfGenerator $pdfGenerator,
    ) {}

    #[Route('/api/rental-requests', name: 'api_rental_request_create', methods: ['POST'])]
    public function create(Request $request): JsonResponse
    {
        $this->denyAccessUnlessGranted('IS_AUTHENTICATED_FULLY');
        $user = $this->getUser();
        $data = json_decode($request->getContent(), true);

        $propertyId = $data['propertyId'] ?? null;
        if (!$propertyId) {
            return $this->json(['error' => 'Le champ propertyId est requis'], 400);
        }

        $property = $this->em->getRepository(Property::class)->find($propertyId);
        if (!$property) {
            return $this->json(['error' => 'Propriété introuvable'], 404);
        }

        if ($property->getStatus() !== 'available') {
            return $this->json(['error' => 'Cette propriété n\'est pas disponible'], 400);
        }

        if ($property->getListingType() !== 'location') {
            return $this->json(['error' => 'Cette propriété n\'est pas en location'], 400);
        }

        if ($property->getOwner() && $property->getOwner()->getId() === $user->getId()) {
            return $this->json(['error' => 'Vous ne pouvez pas louer votre propre propriété'], 400);
        }

        // Vérifier s'il existe déjà une demande en attente
        $existing = $this->em->getRepository(RentalRequest::class)->findOneBy([
            'property' => $property,
            'tenant' => $user,
            'status' => 'pending',
        ]);
        if ($existing) {
            return $this->json(['error' => 'Vous avez déjà une demande en attente pour cette propriété'], 400);
        }

        $rentalRequest = new RentalRequest();
        $rentalRequest->setProperty($property);
        $rentalRequest->setTenant($user);
        $rentalRequest->setMessage($data['message'] ?? null);
        $rentalRequest->setDuration(isset($data['duration']) ? (int)$data['duration'] : null);
        $rentalRequest->setOccupants(isset($data['occupants']) ? (int)$data['occupants'] : null);
        $rentalRequest->setProfession($data['profession'] ?? null);
        $rentalRequest->setHasPets($data['hasPets'] ?? null);
        $rentalRequest->setMoveReason($data['moveReason'] ?? null);

        if (!empty($data['desiredMoveInDate'])) {
            try {
                $rentalRequest->setDesiredMoveInDate(new \DateTime($data['desiredMoveInDate']));
            } catch (\Exception $e) {
                return $this->json(['error' => 'Format de date invalide pour desiredMoveInDate'], 400);
            }
        }

        $this->em->persist($rentalRequest);
        $this->em->flush();

        return $this->json($this->serializeRequest($rentalRequest), 201);
    }

    #[Route('/api/rental-requests/tenant', name: 'api_rental_requests_tenant', methods: ['GET'])]
    public function tenantRequests(): JsonResponse
    {
        $this->denyAccessUnlessGranted('IS_AUTHENTICATED_FULLY');
        $user = $this->getUser();

        $requests = $this->em->getRepository(RentalRequest::class)->findBy(
            ['tenant' => $user],
            ['createdAt' => 'DESC']
        );

        return $this->json(array_map([$this, 'serializeRequest'], $requests));
    }

    #[Route('/api/rental-requests/owner', name: 'api_rental_requests_owner', methods: ['GET'])]
    public function ownerRequests(): JsonResponse
    {
        $this->denyAccessUnlessGranted('IS_AUTHENTICATED_FULLY');
        $user = $this->getUser();

        // Requête directe avec jointure pour éviter le chargement inutile des propriétés
        $requests = $this->em->createQueryBuilder()
            ->select('r')
            ->from(RentalRequest::class, 'r')
            ->join('r.property', 'p')
            ->where('p.owner = :owner')
            ->setParameter('owner', $user)
            ->orderBy('r.createdAt', 'DESC')
            ->getQuery()
            ->getResult();

        return $this->json(array_map([$this, 'serializeRequest'], $requests));
    }

    #[Route('/api/rental-requests/{id}', name: 'api_rental_request_show', methods: ['GET'])]
    public function show(int $id): JsonResponse
    {
        $this->denyAccessUnlessGranted('IS_AUTHENTICATED_FULLY');
        $user = $this->getUser();

        $rentalRequest = $this->em->getRepository(RentalRequest::class)->find($id);
        if (!$rentalRequest) {
            return $this->json(['error' => 'Demande introuvable'], 404);
        }

        // Seul le locataire ou le propriétaire peut voir
        $isOwner = $rentalRequest->getProperty()->getOwner()?->getId() === $user->getId();
        $isTenant = $rentalRequest->getTenant()->getId() === $user->getId();
        if (!$isOwner && !$isTenant) {
            return $this->json(['error' => 'Accès refusé'], 403);
        }

        return $this->json($this->serializeRequest($rentalRequest));
    }

    #[Route('/api/rental-requests/{id}/accept', name: 'api_rental_request_accept', methods: ['PATCH'])]
    public function accept(int $id): JsonResponse
    {
        $this->denyAccessUnlessGranted('IS_AUTHENTICATED_FULLY');
        $user = $this->getUser();

        $rentalRequest = $this->em->getRepository(RentalRequest::class)->find($id);
        if (!$rentalRequest) {
            return $this->json(['error' => 'Demande introuvable'], 404);
        }

        if ($rentalRequest->getProperty()->getOwner()?->getId() !== $user->getId()) {
            return $this->json(['error' => 'Seul le propriétaire peut accepter cette demande'], 403);
        }

        if ($rentalRequest->getStatus() !== 'pending') {
            return $this->json(['error' => 'Cette demande n\'est pas en attente'], 400);
        }

        $rentalRequest->setStatus('accepted');
        $property = $rentalRequest->getProperty();

        // Calculate dates
        $startDate = $rentalRequest->getDesiredMoveInDate() ?? new \DateTime('+1 month');
        $duration = $rentalRequest->getDuration() ?? 12;
        $endDate = (clone $startDate)->modify("+{$duration} months");

        // Create contract
        $contract = new Contract();
        $contract->setRentalRequest($rentalRequest);
        $contract->setProperty($property);
        $contract->setOwner($user);
        $contract->setTenant($rentalRequest->getTenant());
        $contract->setStartDate($startDate);
        $contract->setEndDate($endDate);
        $contract->setMonthlyRent($property->getPrice());
        $contract->setDeposit($property->getPrice() * 2); // 2 months deposit
        $contract->setStatus('pending_signature');

        $this->em->persist($contract);
        $this->em->flush();

        // Generate PDF (needs contract ID)
        $pdfFilename = $this->pdfGenerator->generate($contract);
        $contract->setPdfFilename($pdfFilename);
        $contract->setOwnerSignedAt(new \DateTime());

        $this->em->flush();

        return $this->json($this->serializeRequest($rentalRequest));
    }

    #[Route('/api/rental-requests/{id}/reject', name: 'api_rental_request_reject', methods: ['PATCH'])]
    public function reject(int $id, Request $request): JsonResponse
    {
        $this->denyAccessUnlessGranted('IS_AUTHENTICATED_FULLY');
        $user = $this->getUser();

        $rentalRequest = $this->em->getRepository(RentalRequest::class)->find($id);
        if (!$rentalRequest) {
            return $this->json(['error' => 'Demande introuvable'], 404);
        }

        if ($rentalRequest->getProperty()->getOwner()?->getId() !== $user->getId()) {
            return $this->json(['error' => 'Seul le propriétaire peut rejeter cette demande'], 403);
        }

        if ($rentalRequest->getStatus() !== 'pending') {
            return $this->json(['error' => 'Cette demande n\'est pas en attente'], 400);
        }

        $data = json_decode($request->getContent(), true);
        $rentalRequest->setStatus('rejected');
        $rentalRequest->setRejectionReason($data['rejectionReason'] ?? null);

        $this->em->flush();

        return $this->json($this->serializeRequest($rentalRequest));
    }

    #[Route('/api/rental-requests/{id}/cancel', name: 'api_rental_request_cancel', methods: ['PATCH'])]
    public function cancel(int $id): JsonResponse
    {
        $this->denyAccessUnlessGranted('IS_AUTHENTICATED_FULLY');
        $user = $this->getUser();

        $rentalRequest = $this->em->getRepository(RentalRequest::class)->find($id);
        if (!$rentalRequest) {
            return $this->json(['error' => 'Demande introuvable'], 404);
        }

        if ($rentalRequest->getTenant()->getId() !== $user->getId()) {
            return $this->json(['error' => 'Seul le locataire peut annuler cette demande'], 403);
        }

        if ($rentalRequest->getStatus() !== 'pending') {
            return $this->json(['error' => 'Seules les demandes en attente peuvent être annulées'], 400);
        }

        $rentalRequest->setStatus('cancelled');
        $this->em->flush();

        return $this->json($this->serializeRequest($rentalRequest));
    }

    private function serializeRequest(RentalRequest $r): array
    {
        $property = $r->getProperty();
        $tenant = $r->getTenant();
        $owner = $property->getOwner();
        $city = $property->getCity();
        $contract = $r->getContract();

        return [
            'id' => $r->getId(),
            'status' => $r->getStatus(),
            'message' => $r->getMessage(),
            'occupants' => $r->getOccupants(),
            'profession' => $r->getProfession(),
            'hasPets' => $r->getHasPets(),
            'moveReason' => $r->getMoveReason(),
            'rejectionReason' => $r->getRejectionReason(),
            'desiredMoveInDate' => $r->getDesiredMoveInDate()?->format('Y-m-d'),
            'duration' => $r->getDuration(),
            'createdAt' => $r->getCreatedAt()?->format('c'),
            'updatedAt' => $r->getUpdatedAt()?->format('c'),
            'property' => [
                'id' => $property->getId(),
                'titleFr' => $property->getTitleFr(),
                'titleEn' => $property->getTitleEn(),
                'type' => $property->getType(),
                'price' => $property->getPrice(),
                'city' => $city ? $city->getName() : null,
                'neighborhood' => $property->getNeighborhood(),
                'status' => $property->getStatus(),
            ],
            'tenant' => [
                'id' => $tenant->getId(),
                'name' => $tenant->getName(),
                'email' => $tenant->getEmail(),
                'phone' => $tenant->getPhone(),
            ],
            'owner' => $owner ? [
                'id' => $owner->getId(),
                'name' => $owner->getName(),
                'email' => $owner->getEmail(),
            ] : null,
            'contractId' => $contract?->getId(),
        ];
    }
}
