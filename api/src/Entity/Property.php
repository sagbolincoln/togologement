<?php

namespace App\Entity;

use ApiPlatform\Doctrine\Orm\Filter\BooleanFilter;
use ApiPlatform\Doctrine\Orm\Filter\OrderFilter;
use ApiPlatform\Doctrine\Orm\Filter\RangeFilter;
use ApiPlatform\Doctrine\Orm\Filter\SearchFilter;
use ApiPlatform\Metadata\ApiFilter;
use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Delete;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use ApiPlatform\Metadata\Post;
use ApiPlatform\Metadata\Put;
use App\Repository\PropertyRepository;
use App\State\PropertyPersistProcessor;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Validator\Constraints as Assert;

#[ORM\Entity(repositoryClass: PropertyRepository::class)]
#[ORM\HasLifecycleCallbacks]
#[ApiResource(
    operations: [
        new GetCollection(),
        new Get(),
        new Post(security: "is_granted('ROLE_ADMIN') or is_granted('ROLE_OWNER')", processor: PropertyPersistProcessor::class),
        new Put(security: "is_granted('ROLE_ADMIN') or (is_granted('ROLE_OWNER') and object.getOwner() == user)"),
        new \ApiPlatform\Metadata\Patch(security: "is_granted('ROLE_ADMIN') or (is_granted('ROLE_OWNER') and object.getOwner() == user)"),
        new Delete(security: "is_granted('ROLE_ADMIN') or (is_granted('ROLE_OWNER') and object.getOwner() == user)"),
    ],
    normalizationContext: ['groups' => ['property:read']],
    denormalizationContext: ['groups' => ['property:write']],
    order: ['createdAt' => 'DESC'],
    paginationItemsPerPage: 30,
)]
#[ApiFilter(SearchFilter::class, properties: [
    'type' => 'exact',
    'status' => 'exact',
    'listingType' => 'exact',
    'city.name' => 'exact',
    'city' => 'exact',
    'neighborhood' => 'partial',
    'titleFr' => 'partial',
    'titleEn' => 'partial',
])]
#[ApiFilter(RangeFilter::class, properties: ['price', 'rooms', 'surface'])]
#[ApiFilter(BooleanFilter::class, properties: ['furnished', 'featured', 'negotiable'])]
#[ApiFilter(OrderFilter::class, properties: ['createdAt', 'price', 'surface'], arguments: ['orderParameterName' => 'order'])]
class Property
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['property:read'])]
    private ?int $id = null;

    #[ORM\Column(length: 255)]
    #[Groups(['property:read', 'property:write'])]
    #[Assert\NotBlank]
    private ?string $titleFr = null;

    #[ORM\Column(length: 255)]
    #[Groups(['property:read', 'property:write'])]
    #[Assert\NotBlank]
    private ?string $titleEn = null;

    #[ORM\Column(type: Types::TEXT)]
    #[Groups(['property:read', 'property:write'])]
    private ?string $descriptionFr = null;

    #[ORM\Column(type: Types::TEXT)]
    #[Groups(['property:read', 'property:write'])]
    private ?string $descriptionEn = null;

    #[ORM\Column(length: 20)]
    #[Groups(['property:read', 'property:write'])]
    #[Assert\Choice(choices: ['apartment', 'house', 'room', 'studio', 'villa'])]
    private ?string $type = null;

    #[ORM\Column(length: 20, options: ['default' => 'location'])]
    #[Groups(['property:read', 'property:write'])]
    #[Assert\Choice(choices: ['location', 'achat'])]
    private string $listingType = 'location';

    #[ORM\Column(options: ['default' => false])]
    #[Groups(['property:read', 'property:write'])]
    private bool $negotiable = false;

    #[ORM\Column(length: 20, options: ['default' => 'available'])]
    #[Groups(['property:read', 'property:write'])]
    #[Assert\Choice(choices: ['available', 'rented', 'sold'])]
    private string $status = 'available';

    #[ORM\Column]
    #[Groups(['property:read', 'property:write'])]
    #[Assert\Positive]
    private ?int $price = null;

    #[ORM\Column(length: 10, options: ['default' => 'FCFA'])]
    #[Groups(['property:read', 'property:write'])]
    #[Assert\Choice(choices: ['FCFA', 'EUR', 'USD'])]
    private string $currency = 'FCFA';

    #[ORM\ManyToOne(targetEntity: City::class, inversedBy: 'properties')]
    #[ORM\JoinColumn(nullable: false)]
    #[Groups(['property:read', 'property:write'])]
    private ?City $city = null;

    #[ORM\Column(length: 255, nullable: true)]
    #[Groups(['property:read', 'property:write'])]
    private ?string $neighborhood = null;

    #[ORM\Column(length: 255, nullable: true)]
    #[Groups(['property:read', 'property:write'])]
    private ?string $address = null;

    #[ORM\Column(type: Types::DECIMAL, precision: 10, scale: 7)]
    #[Groups(['property:read', 'property:write'])]
    private ?string $latitude = null;

    #[ORM\Column(type: Types::DECIMAL, precision: 10, scale: 7)]
    #[Groups(['property:read', 'property:write'])]
    private ?string $longitude = null;

    #[ORM\Column]
    #[Groups(['property:read', 'property:write'])]
    #[Assert\PositiveOrZero]
    private ?int $rooms = null;

    #[ORM\Column]
    #[Groups(['property:read', 'property:write'])]
    #[Assert\PositiveOrZero]
    private ?int $bedrooms = null;

    #[ORM\Column]
    #[Groups(['property:read', 'property:write'])]
    #[Assert\PositiveOrZero]
    private ?int $bathrooms = null;

    #[ORM\Column]
    #[Groups(['property:read', 'property:write'])]
    #[Assert\Positive]
    private ?int $surface = null;

    #[ORM\Column(options: ['default' => 0])]
    #[Groups(['property:read', 'property:write'])]
    private int $floor = 0;

    #[ORM\Column(options: ['default' => false])]
    #[Groups(['property:read', 'property:write'])]
    private bool $furnished = false;

    #[ORM\Column(options: ['default' => false])]
    #[Groups(['property:read', 'property:write'])]
    private bool $featured = false;

    #[ORM\Column(length: 255)]
    #[Groups(['property:read', 'property:write'])]
    private ?string $contactName = null;

    #[ORM\Column(length: 50)]
    #[Groups(['property:read', 'property:write'])]
    private ?string $contactPhone = null;

    #[ORM\Column(length: 255, nullable: true)]
    #[Groups(['property:read', 'property:write'])]
    private ?string $contactEmail = null;

    #[ORM\Column(length: 50, nullable: true)]
    #[Groups(['property:read', 'property:write'])]
    private ?string $contactWhatsapp = null;

    #[ORM\Column(type: Types::DATETIME_MUTABLE)]
    #[Groups(['property:read'])]
    private ?\DateTimeInterface $createdAt = null;

    #[ORM\Column(type: Types::DATETIME_MUTABLE)]
    #[Groups(['property:read'])]
    private ?\DateTimeInterface $updatedAt = null;

    #[ORM\ManyToMany(targetEntity: Amenity::class, inversedBy: 'properties')]
    #[Groups(['property:read', 'property:write'])]
    private Collection $amenities;

    #[ORM\OneToMany(mappedBy: 'property', targetEntity: PropertyImage::class, cascade: ['persist', 'remove'], orphanRemoval: true)]
    #[ORM\OrderBy(['position' => 'ASC'])]
    #[Groups(['property:read'])]
    private Collection $images;

    #[ORM\ManyToOne(targetEntity: User::class, inversedBy: 'properties')]
    #[ORM\JoinColumn(nullable: true)]
    #[Groups(['property:read'])]
    private ?User $owner = null;

    #[ORM\Column(options: ['default' => 0])]
    #[Groups(['property:read'])]
    private int $viewCount = 0;

    #[ORM\Column(options: ['default' => 0])]
    #[Groups(['property:read'])]
    private int $contactCount = 0;

    #[ORM\OneToMany(mappedBy: 'property', targetEntity: RentalRequest::class)]
    private Collection $rentalRequests;

    #[ORM\OneToMany(mappedBy: 'property', targetEntity: Contract::class)]
    private Collection $contracts;

    public function __construct()
    {
        $this->amenities = new ArrayCollection();
        $this->images = new ArrayCollection();
        $this->rentalRequests = new ArrayCollection();
        $this->contracts = new ArrayCollection();
        $this->createdAt = new \DateTime();
        $this->updatedAt = new \DateTime();
    }

    #[ORM\PrePersist]
    public function setCreatedAtValue(): void
    {
        $this->createdAt = new \DateTime();
        $this->updatedAt = new \DateTime();
    }

    #[ORM\PreUpdate]
    public function setUpdatedAtValue(): void
    {
        $this->updatedAt = new \DateTime();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getTitleFr(): ?string
    {
        return $this->titleFr;
    }

    public function setTitleFr(string $titleFr): static
    {
        $this->titleFr = $titleFr;
        return $this;
    }

    public function getTitleEn(): ?string
    {
        return $this->titleEn;
    }

    public function setTitleEn(string $titleEn): static
    {
        $this->titleEn = $titleEn;
        return $this;
    }

    public function getDescriptionFr(): ?string
    {
        return $this->descriptionFr;
    }

    public function setDescriptionFr(string $descriptionFr): static
    {
        $this->descriptionFr = $descriptionFr;
        return $this;
    }

    public function getDescriptionEn(): ?string
    {
        return $this->descriptionEn;
    }

    public function setDescriptionEn(string $descriptionEn): static
    {
        $this->descriptionEn = $descriptionEn;
        return $this;
    }

    public function getType(): ?string
    {
        return $this->type;
    }

    public function setType(string $type): static
    {
        $this->type = $type;
        return $this;
    }

    public function getStatus(): string
    {
        return $this->status;
    }

    public function setStatus(string $status): static
    {
        $this->status = $status;
        return $this;
    }

    public function getListingType(): string
    {
        return $this->listingType;
    }

    public function setListingType(string $listingType): static
    {
        $this->listingType = $listingType;
        return $this;
    }

    public function isNegotiable(): bool
    {
        return $this->negotiable;
    }

    public function setNegotiable(bool $negotiable): static
    {
        $this->negotiable = $negotiable;
        return $this;
    }

    public function getPrice(): ?int
    {
        return $this->price;
    }

    public function setPrice(int $price): static
    {
        $this->price = $price;
        return $this;
    }

    public function getCurrency(): string
    {
        return $this->currency;
    }

    public function setCurrency(string $currency): static
    {
        $this->currency = $currency;
        return $this;
    }

    public function getCity(): ?City
    {
        return $this->city;
    }

    public function setCity(?City $city): static
    {
        $this->city = $city;
        return $this;
    }

    public function getNeighborhood(): ?string
    {
        return $this->neighborhood;
    }

    public function setNeighborhood(?string $neighborhood): static
    {
        $this->neighborhood = $neighborhood;
        return $this;
    }

    public function getAddress(): ?string
    {
        return $this->address;
    }

    public function setAddress(?string $address): static
    {
        $this->address = $address;
        return $this;
    }

    public function getLatitude(): ?string
    {
        return $this->latitude;
    }

    public function setLatitude(string $latitude): static
    {
        $this->latitude = $latitude;
        return $this;
    }

    public function getLongitude(): ?string
    {
        return $this->longitude;
    }

    public function setLongitude(string $longitude): static
    {
        $this->longitude = $longitude;
        return $this;
    }

    public function getRooms(): ?int
    {
        return $this->rooms;
    }

    public function setRooms(int $rooms): static
    {
        $this->rooms = $rooms;
        return $this;
    }

    public function getBedrooms(): ?int
    {
        return $this->bedrooms;
    }

    public function setBedrooms(int $bedrooms): static
    {
        $this->bedrooms = $bedrooms;
        return $this;
    }

    public function getBathrooms(): ?int
    {
        return $this->bathrooms;
    }

    public function setBathrooms(int $bathrooms): static
    {
        $this->bathrooms = $bathrooms;
        return $this;
    }

    public function getSurface(): ?int
    {
        return $this->surface;
    }

    public function setSurface(int $surface): static
    {
        $this->surface = $surface;
        return $this;
    }

    public function getFloor(): int
    {
        return $this->floor;
    }

    public function setFloor(int $floor): static
    {
        $this->floor = $floor;
        return $this;
    }

    public function isFurnished(): bool
    {
        return $this->furnished;
    }

    public function setFurnished(bool $furnished): static
    {
        $this->furnished = $furnished;
        return $this;
    }

    public function isFeatured(): bool
    {
        return $this->featured;
    }

    public function setFeatured(bool $featured): static
    {
        $this->featured = $featured;
        return $this;
    }

    public function getContactName(): ?string
    {
        return $this->contactName;
    }

    public function setContactName(string $contactName): static
    {
        $this->contactName = $contactName;
        return $this;
    }

    public function getContactPhone(): ?string
    {
        return $this->contactPhone;
    }

    public function setContactPhone(string $contactPhone): static
    {
        $this->contactPhone = $contactPhone;
        return $this;
    }

    public function getContactEmail(): ?string
    {
        return $this->contactEmail;
    }

    public function setContactEmail(?string $contactEmail): static
    {
        $this->contactEmail = $contactEmail;
        return $this;
    }

    public function getContactWhatsapp(): ?string
    {
        return $this->contactWhatsapp;
    }

    public function setContactWhatsapp(?string $contactWhatsapp): static
    {
        $this->contactWhatsapp = $contactWhatsapp;
        return $this;
    }

    public function getCreatedAt(): ?\DateTimeInterface
    {
        return $this->createdAt;
    }

    public function setCreatedAt(\DateTimeInterface $createdAt): static
    {
        $this->createdAt = $createdAt;
        return $this;
    }

    public function getUpdatedAt(): ?\DateTimeInterface
    {
        return $this->updatedAt;
    }

    public function setUpdatedAt(\DateTimeInterface $updatedAt): static
    {
        $this->updatedAt = $updatedAt;
        return $this;
    }

    public function getAmenities(): Collection
    {
        return $this->amenities;
    }

    public function addAmenity(Amenity $amenity): static
    {
        if (!$this->amenities->contains($amenity)) {
            $this->amenities->add($amenity);
        }
        return $this;
    }

    public function removeAmenity(Amenity $amenity): static
    {
        $this->amenities->removeElement($amenity);
        return $this;
    }

    public function getImages(): Collection
    {
        return $this->images;
    }

    public function addImage(PropertyImage $image): static
    {
        if (!$this->images->contains($image)) {
            $this->images->add($image);
            $image->setProperty($this);
        }
        return $this;
    }

    public function removeImage(PropertyImage $image): static
    {
        if ($this->images->removeElement($image)) {
            if ($image->getProperty() === $this) {
                $image->setProperty(null);
            }
        }
        return $this;
    }

    public function getOwner(): ?User
    {
        return $this->owner;
    }

    public function setOwner(?User $owner): static
    {
        $this->owner = $owner;
        return $this;
    }

    public function getViewCount(): int
    {
        return $this->viewCount;
    }

    public function setViewCount(int $viewCount): static
    {
        $this->viewCount = $viewCount;
        return $this;
    }

    public function incrementViewCount(): static
    {
        $this->viewCount++;
        return $this;
    }

    public function getContactCount(): int
    {
        return $this->contactCount;
    }

    public function setContactCount(int $contactCount): static
    {
        $this->contactCount = $contactCount;
        return $this;
    }

    public function incrementContactCount(): static
    {
        $this->contactCount++;
        return $this;
    }

    public function getRentalRequests(): Collection
    {
        return $this->rentalRequests;
    }

    public function getContracts(): Collection
    {
        return $this->contracts;
    }
}
