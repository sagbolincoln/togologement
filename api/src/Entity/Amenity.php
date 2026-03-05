<?php

namespace App\Entity;

use ApiPlatform\Metadata\ApiResource;
use ApiPlatform\Metadata\Get;
use ApiPlatform\Metadata\GetCollection;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;

#[ORM\Entity]
#[ApiResource(
    operations: [
        new GetCollection(),
        new Get(),
    ],
    normalizationContext: ['groups' => ['amenity:read']],
    order: ['code' => 'ASC'],
)]
class Amenity
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['amenity:read', 'property:read'])]
    private ?int $id = null;

    #[ORM\Column(length: 50, unique: true)]
    #[Groups(['amenity:read', 'property:read'])]
    private ?string $code = null;

    #[ORM\Column(length: 100)]
    #[Groups(['amenity:read', 'property:read'])]
    private ?string $labelFr = null;

    #[ORM\Column(length: 100)]
    #[Groups(['amenity:read', 'property:read'])]
    private ?string $labelEn = null;

    #[ORM\Column(length: 50)]
    #[Groups(['amenity:read', 'property:read'])]
    private ?string $icon = null;

    #[ORM\ManyToMany(targetEntity: Property::class, mappedBy: 'amenities')]
    private Collection $properties;

    public function __construct()
    {
        $this->properties = new ArrayCollection();
    }

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getCode(): ?string
    {
        return $this->code;
    }

    public function setCode(string $code): static
    {
        $this->code = $code;
        return $this;
    }

    public function getLabelFr(): ?string
    {
        return $this->labelFr;
    }

    public function setLabelFr(string $labelFr): static
    {
        $this->labelFr = $labelFr;
        return $this;
    }

    public function getLabelEn(): ?string
    {
        return $this->labelEn;
    }

    public function setLabelEn(string $labelEn): static
    {
        $this->labelEn = $labelEn;
        return $this;
    }

    public function getIcon(): ?string
    {
        return $this->icon;
    }

    public function setIcon(string $icon): static
    {
        $this->icon = $icon;
        return $this;
    }

    public function getProperties(): Collection
    {
        return $this->properties;
    }
}
