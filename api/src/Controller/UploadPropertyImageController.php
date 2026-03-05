<?php

namespace App\Controller;

use App\Entity\Property;
use App\Entity\PropertyImage;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpKernel\Attribute\AsController;
use Symfony\Component\HttpKernel\Exception\BadRequestHttpException;

#[AsController]
class UploadPropertyImageController extends AbstractController
{
    public function __invoke(Request $request, int $propertyId, EntityManagerInterface $em): JsonResponse
    {
        $property = $em->getRepository(Property::class)->find($propertyId);
        if (!$property) {
            throw $this->createNotFoundException('Propriété introuvable');
        }

        // Check ownership for ROLE_OWNER
        $user = $this->getUser();
        if ($user && !$this->isGranted('ROLE_ADMIN') && $property->getOwner() !== $user) {
            throw $this->createAccessDeniedException('Vous ne pouvez uploader des images que sur vos propres propriétés');
        }

        $uploadedFile = $request->files->get('file');
        if (!$uploadedFile) {
            throw new BadRequestHttpException('Aucun fichier envoyé');
        }

        // Valider le type MIME
        $allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
        if (!in_array($uploadedFile->getMimeType(), $allowedMimeTypes, true)) {
            throw new BadRequestHttpException('Type de fichier non autorisé. Formats acceptés : JPEG, PNG, WebP, GIF');
        }

        // Valider la taille (5 Mo max)
        $maxSize = 5 * 1024 * 1024;
        if ($uploadedFile->getSize() > $maxSize) {
            throw new BadRequestHttpException('Le fichier est trop volumineux. Taille maximale : 5 Mo');
        }

        $image = new PropertyImage();
        $image->setProperty($property);
        $image->setImageFile($uploadedFile);
        $image->setPosition($property->getImages()->count());

        $em->persist($image);
        $em->flush();

        return new JsonResponse([
            'id' => $image->getId(),
            'filename' => $image->getFilename(),
            'url' => $image->getUrl(),
            'position' => $image->getPosition(),
        ], 201);
    }
}
