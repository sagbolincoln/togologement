<?php

namespace App\Entity;

use App\Repository\RentalRequestRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Validator\Constraints as Assert;

#[ORM\Entity(repositoryClass: RentalRequestRepository::class)]
#[ORM\HasLifecycleCallbacks]
class RentalRequest
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['rental:read'])]
    private ?int $id = null;

    #[ORM\ManyToOne(targetEntity: Property::class, inversedBy: 'rentalRequests')]
    #[ORM\JoinColumn(nullable: false)]
    #[Groups(['rental:read'])]
    private ?Property $property = null;

    #[ORM\ManyToOne(targetEntity: User::class, inversedBy: 'rentalRequestsAsTenant')]
    #[ORM\JoinColumn(nullable: false)]
    #[Groups(['rental:read'])]
    private ?User $tenant = null;

    #[ORM\Column(length: 20, options: ['default' => 'pending'])]
    #[Groups(['rental:read', 'rental:write'])]
    #[Assert\Choice(choices: ['pending', 'accepted', 'rejected', 'cancelled'])]
    private string $status = 'pending';

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    #[Groups(['rental:read', 'rental:write'])]
    private ?string $message = null;

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    #[Groups(['rental:read', 'rental:write'])]
    private ?string $rejectionReason = null;

    #[ORM\Column(type: Types::DATE_MUTABLE, nullable: true)]
    #[Groups(['rental:read', 'rental:write'])]
    private ?\DateTimeInterface $desiredMoveInDate = null;

    #[ORM\Column(nullable: true)]
    #[Groups(['rental:read', 'rental:write'])]
    #[Assert\Positive]
    private ?int $duration = null;

    #[ORM\Column(type: Types::DATETIME_MUTABLE)]
    #[Groups(['rental:read'])]
    private ?\DateTimeInterface $createdAt = null;

    #[ORM\Column(type: Types::DATETIME_MUTABLE)]
    #[Groups(['rental:read'])]
    private ?\DateTimeInterface $updatedAt = null;

    #[ORM\Column(nullable: true)]
    #[Groups(['rental:read', 'rental:write'])]
    #[Assert\Positive]
    private ?int $occupants = null;

    #[ORM\Column(length: 255, nullable: true)]
    #[Groups(['rental:read', 'rental:write'])]
    private ?string $profession = null;

    #[ORM\Column(length: 10, nullable: true)]
    #[Groups(['rental:read', 'rental:write'])]
    #[Assert\Choice(choices: ['yes', 'no'], message: 'La valeur doit être "yes" ou "no".')]
    private ?string $hasPets = null;

    #[ORM\Column(length: 100, nullable: true)]
    #[Groups(['rental:read', 'rental:write'])]
    private ?string $moveReason = null;

    #[ORM\OneToOne(mappedBy: 'rentalRequest', targetEntity: Contract::class)]
    #[Groups(['rental:read'])]
    private ?Contract $contract = null;

    public function __construct()
    {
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

    public function getProperty(): ?Property
    {
        return $this->property;
    }

    public function setProperty(?Property $property): static
    {
        $this->property = $property;
        return $this;
    }

    public function getTenant(): ?User
    {
        return $this->tenant;
    }

    public function setTenant(?User $tenant): static
    {
        $this->tenant = $tenant;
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

    public function getMessage(): ?string
    {
        return $this->message;
    }

    public function setMessage(?string $message): static
    {
        $this->message = $message;
        return $this;
    }

    public function getRejectionReason(): ?string
    {
        return $this->rejectionReason;
    }

    public function setRejectionReason(?string $rejectionReason): static
    {
        $this->rejectionReason = $rejectionReason;
        return $this;
    }

    public function getDesiredMoveInDate(): ?\DateTimeInterface
    {
        return $this->desiredMoveInDate;
    }

    public function setDesiredMoveInDate(?\DateTimeInterface $desiredMoveInDate): static
    {
        $this->desiredMoveInDate = $desiredMoveInDate;
        return $this;
    }

    public function getDuration(): ?int
    {
        return $this->duration;
    }

    public function setDuration(?int $duration): static
    {
        $this->duration = $duration;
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

    public function getOccupants(): ?int
    {
        return $this->occupants;
    }

    public function setOccupants(?int $occupants): static
    {
        $this->occupants = $occupants;
        return $this;
    }

    public function getProfession(): ?string
    {
        return $this->profession;
    }

    public function setProfession(?string $profession): static
    {
        $this->profession = $profession;
        return $this;
    }

    public function getHasPets(): ?string
    {
        return $this->hasPets;
    }

    public function setHasPets(?string $hasPets): static
    {
        $this->hasPets = $hasPets;
        return $this;
    }

    public function getMoveReason(): ?string
    {
        return $this->moveReason;
    }

    public function setMoveReason(?string $moveReason): static
    {
        $this->moveReason = $moveReason;
        return $this;
    }

    public function getContract(): ?Contract
    {
        return $this->contract;
    }

    public function setContract(?Contract $contract): static
    {
        $this->contract = $contract;
        if ($contract !== null && $contract->getRentalRequest() !== $this) {
            $contract->setRentalRequest($this);
        }
        return $this;
    }
}
