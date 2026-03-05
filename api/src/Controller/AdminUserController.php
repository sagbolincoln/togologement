<?php

namespace App\Controller;

use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[IsGranted('ROLE_ADMIN')]
class AdminUserController extends AbstractController
{
    #[Route('/api/admin/users', name: 'api_admin_users', methods: ['GET'])]
    public function list(EntityManagerInterface $em): JsonResponse
    {
        $users = $em->getRepository(User::class)->findAll();

        $data = [];
        foreach ($users as $user) {
            $data[] = [
                'id' => $user->getId(),
                'email' => $user->getEmail(),
                'name' => $user->getName(),
                'phone' => $user->getPhone(),
                'roles' => $user->getRoles(),
                'active' => $user->isActive(),
                'createdAt' => $user->getCreatedAt()?->format('Y-m-d'),
                'propertyCount' => $user->getProperties()->count(),
            ];
        }

        return $this->json($data);
    }

    #[Route('/api/admin/users/{id}/toggle-active', name: 'api_admin_toggle_user', methods: ['PATCH'])]
    public function toggleActive(int $id, EntityManagerInterface $em): JsonResponse
    {
        $user = $em->getRepository(User::class)->find($id);

        if (!$user) {
            return $this->json(['error' => 'Utilisateur introuvable'], Response::HTTP_NOT_FOUND);
        }

        $user->setActive(!$user->isActive());
        $em->flush();

        return $this->json([
            'id' => $user->getId(),
            'active' => $user->isActive(),
        ]);
    }
}
