<?php

namespace App\Controller;

use App\Entity\Property;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\Validator\Constraints as Assert;
use Symfony\Component\Validator\Validator\ValidatorInterface;

class ContactController extends AbstractController
{
    #[Route('/api/contact', name: 'api_contact', methods: ['POST'])]
    public function __invoke(Request $request, ValidatorInterface $validator, EntityManagerInterface $em): JsonResponse
    {
        $data = json_decode($request->getContent(), true);

        if (!$data) {
            return $this->json(['success' => false, 'message' => 'JSON invalide'], Response::HTTP_BAD_REQUEST);
        }

        $constraints = new Assert\Collection([
            'name' => [new Assert\NotBlank(), new Assert\Length(['min' => 2, 'max' => 100])],
            'email' => [new Assert\NotBlank(), new Assert\Email()],
            'phone' => new Assert\Optional([new Assert\Length(['max' => 50])]),
            'message' => [new Assert\NotBlank(), new Assert\Length(['min' => 10, 'max' => 2000])],
            'propertyId' => new Assert\Optional([new Assert\Positive()]),
        ]);

        $violations = $validator->validate($data, $constraints);

        if (count($violations) > 0) {
            $errors = [];
            foreach ($violations as $violation) {
                $errors[$violation->getPropertyPath()] = $violation->getMessage();
            }
            return $this->json(['success' => false, 'errors' => $errors], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        // Incrément atomique du compteur de contacts
        if (!empty($data['propertyId'])) {
            $em->createQueryBuilder()
                ->update(Property::class, 'p')
                ->set('p.contactCount', 'p.contactCount + 1')
                ->where('p.id = :id')
                ->setParameter('id', (int)$data['propertyId'])
                ->getQuery()
                ->execute();
        }

        return $this->json([
            'success' => true,
            'message' => 'Message envoyé avec succès',
        ]);
    }
}
