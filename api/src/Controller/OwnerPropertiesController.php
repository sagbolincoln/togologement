<?php

namespace App\Controller;

use App\Entity\Property;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Annotation\Route;
use Symfony\Component\Security\Http\Attribute\IsGranted;

#[IsGranted('IS_AUTHENTICATED_FULLY')]
class OwnerPropertiesController extends AbstractController
{
    #[Route('/api/owner/properties', name: 'api_owner_properties', methods: ['GET'])]
    public function __invoke(EntityManagerInterface $em): JsonResponse
    {
        $user = $this->getUser();

        $properties = $em->getRepository(Property::class)->findBy(
            ['owner' => $user],
            ['createdAt' => 'DESC']
        );

        $data = [];
        foreach ($properties as $property) {
            $city = $property->getCity();
            $images = [];
            foreach ($property->getImages() as $img) {
                $images[] = [
                    'id' => $img->getId(),
                    'filename' => $img->getFilename(),
                    'url' => $img->getUrl(),
                    'position' => $img->getPosition(),
                ];
            }

            $amenities = [];
            foreach ($property->getAmenities() as $amenity) {
                $amenities[] = [
                    'id' => $amenity->getId(),
                    'code' => $amenity->getCode(),
                    'labelFr' => $amenity->getLabelFr(),
                    'labelEn' => $amenity->getLabelEn(),
                    'icon' => $amenity->getIcon(),
                ];
            }

            $data[] = [
                'id' => $property->getId(),
                'titleFr' => $property->getTitleFr(),
                'titleEn' => $property->getTitleEn(),
                'descriptionFr' => $property->getDescriptionFr(),
                'descriptionEn' => $property->getDescriptionEn(),
                'type' => $property->getType(),
                'status' => $property->getStatus(),
                'price' => $property->getPrice(),
                'currency' => $property->getCurrency(),
                'city' => $city ? ['id' => $city->getId(), 'name' => $city->getName()] : null,
                'neighborhood' => $property->getNeighborhood(),
                'address' => $property->getAddress(),
                'latitude' => $property->getLatitude(),
                'longitude' => $property->getLongitude(),
                'rooms' => $property->getRooms(),
                'bedrooms' => $property->getBedrooms(),
                'bathrooms' => $property->getBathrooms(),
                'surface' => $property->getSurface(),
                'floor' => $property->getFloor(),
                'furnished' => $property->isFurnished(),
                'featured' => $property->isFeatured(),
                'contactName' => $property->getContactName(),
                'contactPhone' => $property->getContactPhone(),
                'contactEmail' => $property->getContactEmail(),
                'contactWhatsapp' => $property->getContactWhatsapp(),
                'viewCount' => $property->getViewCount(),
                'contactCount' => $property->getContactCount(),
                'images' => $images,
                'amenities' => $amenities,
                'createdAt' => $property->getCreatedAt()?->format('c'),
                'updatedAt' => $property->getUpdatedAt()?->format('c'),
            ];
        }

        return $this->json($data);
    }
}
