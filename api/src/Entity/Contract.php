<?php

namespace App\Entity;

use App\Repository\ContractRepository;
use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;
use Symfony\Component\Validator\Constraints as Assert;

#[ORM\Entity(repositoryClass: ContractRepository::class)]
#[ORM\HasLifecycleCallbacks]
class Contract
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['contract:read'])]
    private ?int $id = null;

    #[ORM\OneToOne(inversedBy: 'contract', targetEntity: RentalRequest::class)]
    #[ORM\JoinColumn(nullable: false, unique: true)]
    #[Groups(['contract:read'])]
    private ?RentalRequest $rentalRequest = null;

    #[ORM\ManyToOne(targetEntity: Property::class, inversedBy: 'contracts')]
    #[ORM\JoinColumn(nullable: false)]
    #[Groups(['contract:read'])]
    private ?Property $property = null;

    #[ORM\ManyToOne(targetEntity: User::class, inversedBy: 'contractsAsOwner')]
    #[ORM\JoinColumn(nullable: false)]
    #[Groups(['contract:read'])]
    private ?User $owner = null;

    #[ORM\ManyToOne(targetEntity: User::class, inversedBy: 'contractsAsTenant')]
    #[ORM\JoinColumn(nullable: false)]
    #[Groups(['contract:read'])]
    private ?User $tenant = null;

    #[ORM\Column(type: Types::DATE_MUTABLE)]
    #[Groups(['contract:read', 'contract:write'])]
    private ?\DateTimeInterface $startDate = null;

    #[ORM\Column(type: Types::DATE_MUTABLE)]
    #[Groups(['contract:read', 'contract:write'])]
    private ?\DateTimeInterface $endDate = null;

    #[ORM\Column]
    #[Groups(['contract:read', 'contract:write'])]
    #[Assert\Positive]
    private ?int $monthlyRent = null;

    #[ORM\Column(options: ['default' => 0])]
    #[Groups(['contract:read', 'contract:write'])]
    #[Assert\PositiveOrZero]
    private int $deposit = 0;

    #[ORM\Column(length: 30, options: ['default' => 'draft'])]
    #[Groups(['contract:read', 'contract:write'])]
    #[Assert\Choice(choices: ['draft', 'pending_signature', 'signed', 'active', 'terminated'])]
    private string $status = 'draft';

    #[ORM\Column(type: Types::DATETIME_MUTABLE, nullable: true)]
    #[Groups(['contract:read'])]
    private ?\DateTimeInterface $tenantSignedAt = null;

    #[ORM\Column(type: Types::DATETIME_MUTABLE, nullable: true)]
    #[Groups(['contract:read'])]
    private ?\DateTimeInterface $ownerSignedAt = null;

    #[ORM\Column(length: 20, nullable: true)]
    #[Groups(['contract:read', 'contract:write'])]
    #[Assert\Choice(choices: ['cash', 'bank_transfer', 'mobile_money', 'check'], message: 'Méthode de paiement invalide.')]
    private ?string $paymentMethod = null;

    #[ORM\Column(length: 20, options: ['default' => 'unpaid'])]
    #[Groups(['contract:read', 'contract:write'])]
    #[Assert\Choice(choices: ['unpaid', 'partial', 'paid'])]
    private string $paymentStatus = 'unpaid';

    #[ORM\Column(length: 255, nullable: true)]
    #[Groups(['contract:read'])]
    private ?string $pdfFilename = null;

    #[ORM\Column(type: Types::TEXT, nullable: true)]
    #[Groups(['contract:read', 'contract:write'])]
    private ?string $terms = null;

    #[ORM\Column(type: Types::DATETIME_MUTABLE)]
    #[Groups(['contract:read'])]
    private ?\DateTimeInterface $createdAt = null;

    #[ORM\Column(type: Types::DATETIME_MUTABLE)]
    #[Groups(['contract:read'])]
    private ?\DateTimeInterface $updatedAt = null;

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

    public function getRentalRequest(): ?RentalRequest
    {
        return $this->rentalRequest;
    }

    public function setRentalRequest(?RentalRequest $rentalRequest): static
    {
        $this->rentalRequest = $rentalRequest;
        return $this;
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

    public function getOwner(): ?User
    {
        return $this->owner;
    }

    public function setOwner(?User $owner): static
    {
        $this->owner = $owner;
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

    public function getStartDate(): ?\DateTimeInterface
    {
        return $this->startDate;
    }

    public function setStartDate(\DateTimeInterface $startDate): static
    {
        $this->startDate = $startDate;
        return $this;
    }

    public function getEndDate(): ?\DateTimeInterface
    {
        return $this->endDate;
    }

    public function setEndDate(\DateTimeInterface $endDate): static
    {
        $this->endDate = $endDate;
        return $this;
    }

    public function getMonthlyRent(): ?int
    {
        return $this->monthlyRent;
    }

    public function setMonthlyRent(int $monthlyRent): static
    {
        $this->monthlyRent = $monthlyRent;
        return $this;
    }

    public function getDeposit(): int
    {
        return $this->deposit;
    }

    public function setDeposit(int $deposit): static
    {
        $this->deposit = $deposit;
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

    public function getTenantSignedAt(): ?\DateTimeInterface
    {
        return $this->tenantSignedAt;
    }

    public function setTenantSignedAt(?\DateTimeInterface $tenantSignedAt): static
    {
        $this->tenantSignedAt = $tenantSignedAt;
        return $this;
    }

    public function getOwnerSignedAt(): ?\DateTimeInterface
    {
        return $this->ownerSignedAt;
    }

    public function setOwnerSignedAt(?\DateTimeInterface $ownerSignedAt): static
    {
        $this->ownerSignedAt = $ownerSignedAt;
        return $this;
    }

    public function getPaymentMethod(): ?string
    {
        return $this->paymentMethod;
    }

    public function setPaymentMethod(?string $paymentMethod): static
    {
        $this->paymentMethod = $paymentMethod;
        return $this;
    }

    public function getPaymentStatus(): string
    {
        return $this->paymentStatus;
    }

    public function setPaymentStatus(string $paymentStatus): static
    {
        $this->paymentStatus = $paymentStatus;
        return $this;
    }

    public function getPdfFilename(): ?string
    {
        return $this->pdfFilename;
    }

    public function setPdfFilename(?string $pdfFilename): static
    {
        $this->pdfFilename = $pdfFilename;
        return $this;
    }

    public function getTerms(): ?string
    {
        return $this->terms;
    }

    public function setTerms(?string $terms): static
    {
        $this->terms = $terms;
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
}
