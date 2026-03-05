<?php

namespace App\Controller;

use App\Entity\Property;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

class PropertyViewController extends AbstractController
{
    #[Route('/api/properties/{id}/view', name: 'api_property_view', methods: ['POST'])]
    public function __invoke(int $id, EntityManagerInterface $em): JsonResponse
    {
        // Incrément atomique pour éviter les race conditions
        $updated = $em->createQueryBuilder()
            ->update(Property::class, 'p')
            ->set('p.viewCount', 'p.viewCount + 1')
            ->where('p.id = :id')
            ->setParameter('id', $id)
            ->getQuery()
            ->execute();

        if ($updated === 0) {
            return $this->json(['error' => 'Propriété introuvable'], Response::HTTP_NOT_FOUND);
        }

        $property = $em->getRepository(Property::class)->find($id);

        return $this->json(['viewCount' => $property->getViewCount()]);
    }
}
