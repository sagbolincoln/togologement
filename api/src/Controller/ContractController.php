<?php

namespace App\Controller;

use App\Entity\Contract;
use App\Entity\Property;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\ResponseHeaderBag;
use Symfony\Component\Routing\Annotation\Route;

class ContractController extends AbstractController
{
    public function __construct(private EntityManagerInterface $em) {}

    #[Route('/api/contracts/tenant', name: 'api_contracts_tenant', methods: ['GET'])]
    public function tenantContracts(): JsonResponse
    {
        $this->denyAccessUnlessGranted('IS_AUTHENTICATED_FULLY');
        $user = $this->getUser();

        $contracts = $this->em->getRepository(Contract::class)->findBy(
            ['tenant' => $user],
            ['createdAt' => 'DESC']
        );

        return $this->json(array_map([$this, 'serializeContract'], $contracts));
    }

    #[Route('/api/contracts/owner', name: 'api_contracts_owner', methods: ['GET'])]
    public function ownerContracts(): JsonResponse
    {
        $this->denyAccessUnlessGranted('IS_AUTHENTICATED_FULLY');
        $user = $this->getUser();

        $contracts = $this->em->getRepository(Contract::class)->findBy(
            ['owner' => $user],
            ['createdAt' => 'DESC']
        );

        return $this->json(array_map([$this, 'serializeContract'], $contracts));
    }

    #[Route('/api/contracts/{id}', name: 'api_contract_show', methods: ['GET'])]
    public function show(int $id): JsonResponse
    {
        $this->denyAccessUnlessGranted('IS_AUTHENTICATED_FULLY');
        $user = $this->getUser();

        $contract = $this->em->getRepository(Contract::class)->find($id);
        if (!$contract) {
            return $this->json(['error' => 'Contrat introuvable'], 404);
        }

        if ($contract->getOwner()->getId() !== $user->getId() && $contract->getTenant()->getId() !== $user->getId()) {
            return $this->json(['error' => 'Accès refusé'], 403);
        }

        return $this->json($this->serializeContract($contract));
    }

    #[Route('/api/contracts/{id}/sign', name: 'api_contract_sign', methods: ['PATCH'])]
    public function sign(int $id): JsonResponse
    {
        $this->denyAccessUnlessGranted('IS_AUTHENTICATED_FULLY');
        $user = $this->getUser();

        $contract = $this->em->getRepository(Contract::class)->find($id);
        if (!$contract) {
            return $this->json(['error' => 'Contrat introuvable'], 404);
        }

        if ($contract->getTenant()->getId() !== $user->getId()) {
            return $this->json(['error' => 'Seul le locataire peut signer le contrat'], 403);
        }

        if ($contract->getStatus() !== 'pending_signature') {
            return $this->json(['error' => 'Le contrat n\'est pas en attente de signature'], 400);
        }

        $contract->setTenantSignedAt(new \DateTime());
        $contract->setStatus('signed');

        $this->em->flush();

        return $this->json($this->serializeContract($contract));
    }

    #[Route('/api/contracts/{id}/pdf', name: 'api_contract_pdf', methods: ['GET'])]
    public function downloadPdf(int $id): BinaryFileResponse|JsonResponse
    {
        $this->denyAccessUnlessGranted('IS_AUTHENTICATED_FULLY');
        $user = $this->getUser();

        $contract = $this->em->getRepository(Contract::class)->find($id);
        if (!$contract) {
            return $this->json(['error' => 'Contrat introuvable'], 404);
        }

        if ($contract->getOwner()->getId() !== $user->getId() && $contract->getTenant()->getId() !== $user->getId()) {
            return $this->json(['error' => 'Accès refusé'], 403);
        }

        if (!$contract->getPdfFilename()) {
            return $this->json(['error' => 'Le PDF n\'a pas encore été généré'], 404);
        }

        $filePath = $this->getParameter('kernel.project_dir') . '/public/uploads/contracts/' . basename($contract->getPdfFilename());
        if (!file_exists($filePath)) {
            return $this->json(['error' => 'Fichier PDF introuvable'], 404);
        }

        $response = new BinaryFileResponse($filePath);
        $response->setContentDisposition(
            ResponseHeaderBag::DISPOSITION_ATTACHMENT,
            'contrat_' . $contract->getId() . '.pdf'
        );

        return $response;
    }

    #[Route('/api/contracts/{id}/payment', name: 'api_contract_payment', methods: ['PATCH'])]
    public function updatePayment(int $id, Request $request): JsonResponse
    {
        $this->denyAccessUnlessGranted('IS_AUTHENTICATED_FULLY');
        $user = $this->getUser();

        $contract = $this->em->getRepository(Contract::class)->find($id);
        if (!$contract) {
            return $this->json(['error' => 'Contrat introuvable'], 404);
        }

        if ($contract->getOwner()->getId() !== $user->getId()) {
            return $this->json(['error' => 'Seul le propriétaire peut modifier le paiement'], 403);
        }

        $data = json_decode($request->getContent(), true);

        if (isset($data['paymentMethod'])) {
            $allowedMethods = ['cash', 'bank_transfer', 'mobile_money', 'check'];
            if (!in_array($data['paymentMethod'], $allowedMethods, true)) {
                return $this->json(['error' => 'Méthode de paiement invalide'], 400);
            }
            $contract->setPaymentMethod($data['paymentMethod']);
        }
        if (isset($data['paymentStatus'])) {
            $allowedStatuses = ['unpaid', 'partial', 'paid'];
            if (!in_array($data['paymentStatus'], $allowedStatuses, true)) {
                return $this->json(['error' => 'Statut de paiement invalide'], 400);
            }
            $contract->setPaymentStatus($data['paymentStatus']);

            // Quand le paiement est complet, activer le contrat et marquer la propriété comme louée
            if ($data['paymentStatus'] === 'paid') {
                $property = $contract->getProperty();
                if ($property->getStatus() === 'rented') {
                    return $this->json(['error' => 'Cette propriété est déjà louée'], 400);
                }
                $contract->setStatus('active');
                $property->setStatus('rented');
            }
        }

        $this->em->flush();

        return $this->json($this->serializeContract($contract));
    }

    private function serializeContract(Contract $c): array
    {
        $property = $c->getProperty();
        $owner = $c->getOwner();
        $tenant = $c->getTenant();
        $city = $property->getCity();

        return [
            'id' => $c->getId(),
            'rentalRequestId' => $c->getRentalRequest()?->getId(),
            'status' => $c->getStatus(),
            'startDate' => $c->getStartDate()?->format('Y-m-d'),
            'endDate' => $c->getEndDate()?->format('Y-m-d'),
            'monthlyRent' => $c->getMonthlyRent(),
            'deposit' => $c->getDeposit(),
            'tenantSignedAt' => $c->getTenantSignedAt()?->format('c'),
            'ownerSignedAt' => $c->getOwnerSignedAt()?->format('c'),
            'paymentMethod' => $c->getPaymentMethod(),
            'paymentStatus' => $c->getPaymentStatus(),
            'pdfFilename' => $c->getPdfFilename(),
            'terms' => $c->getTerms(),
            'createdAt' => $c->getCreatedAt()?->format('c'),
            'updatedAt' => $c->getUpdatedAt()?->format('c'),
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
            'owner' => [
                'id' => $owner->getId(),
                'name' => $owner->getName(),
                'email' => $owner->getEmail(),
                'phone' => $owner->getPhone(),
            ],
            'tenant' => [
                'id' => $tenant->getId(),
                'name' => $tenant->getName(),
                'email' => $tenant->getEmail(),
                'phone' => $tenant->getPhone(),
            ],
        ];
    }
}
