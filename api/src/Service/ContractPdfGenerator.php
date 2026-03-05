<?php

namespace App\Service;

use App\Entity\Contract;
use Dompdf\Dompdf;
use Dompdf\Options;

class ContractPdfGenerator
{
    private string $uploadsDir;

    public function __construct(string $projectDir)
    {
        $this->uploadsDir = $projectDir . '/public/uploads/contracts';
    }

    public function generate(Contract $contract): string
    {
        if (!is_dir($this->uploadsDir) && !mkdir($this->uploadsDir, 0755, true)) {
            throw new \RuntimeException('Impossible de créer le répertoire des contrats : ' . $this->uploadsDir);
        }

        $options = new Options();
        $options->set('isHtml5ParserEnabled', true);
        $options->set('isRemoteEnabled', false);
        $options->set('defaultFont', 'Helvetica');

        $dompdf = new Dompdf($options);

        $html = $this->buildHtml($contract);
        $dompdf->loadHtml($html);
        $dompdf->setPaper('A4', 'portrait');
        $dompdf->render();

        $filename = 'contract_' . $contract->getId() . '.pdf';
        $filepath = $this->uploadsDir . '/' . basename($filename);
        $result = file_put_contents($filepath, $dompdf->output());

        if ($result === false) {
            throw new \RuntimeException('Impossible d\'écrire le fichier PDF : ' . $filepath);
        }

        return $filename;
    }

    private function buildHtml(Contract $contract): string
    {
        $property = $contract->getProperty();
        $owner = $contract->getOwner();
        $tenant = $contract->getTenant();
        $city = $property->getCity();

        $startDate = $contract->getStartDate()->format('d/m/Y');
        $endDate = $contract->getEndDate()->format('d/m/Y');
        $monthlyRent = number_format($contract->getMonthlyRent(), 0, ',', ' ');
        $deposit = number_format($contract->getDeposit(), 0, ',', ' ');
        $terms = $contract->getTerms() ? nl2br(htmlspecialchars($contract->getTerms())) : 'Aucune condition particulière.';
        $today = (new \DateTime())->format('d/m/Y');
        $cityName = $city ? $city->getName() : 'Lomé';

        return <<<HTML
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<style>
    body { font-family: Helvetica, Arial, sans-serif; font-size: 12px; line-height: 1.6; color: #333; margin: 40px; }
    h1 { text-align: center; font-size: 20px; color: #2563eb; margin-bottom: 5px; }
    h2 { font-size: 14px; color: #1e40af; border-bottom: 2px solid #2563eb; padding-bottom: 5px; margin-top: 25px; }
    .header { text-align: center; margin-bottom: 30px; border-bottom: 3px solid #2563eb; padding-bottom: 15px; }
    .subtitle { text-align: center; font-size: 11px; color: #666; }
    .contract-id { text-align: center; font-size: 10px; color: #999; margin-top: 5px; }
    .section { margin-bottom: 15px; }
    .row { display: flex; margin-bottom: 5px; }
    .label { font-weight: bold; width: 200px; }
    table { width: 100%; border-collapse: collapse; margin: 10px 0; }
    table th, table td { border: 1px solid #ddd; padding: 8px; text-align: left; }
    table th { background: #f0f4ff; font-weight: bold; }
    .signature-block { margin-top: 40px; }
    .signature-row { display: table; width: 100%; }
    .signature-col { display: table-cell; width: 50%; padding: 10px; vertical-align: top; }
    .signature-line { border-top: 1px solid #333; margin-top: 60px; padding-top: 5px; }
    .footer { text-align: center; font-size: 10px; color: #999; margin-top: 40px; border-top: 1px solid #ddd; padding-top: 10px; }
    .amount { font-weight: bold; color: #2563eb; }
</style>
</head>
<body>
    <div class="header">
        <h1>CONTRAT DE LOCATION</h1>
        <p class="subtitle">TogoLogement - Plateforme de gestion immobilière</p>
        <p class="contract-id">Contrat N° {$contract->getId()}</p>
    </div>

    <h2>1. LES PARTIES</h2>
    <table>
        <tr>
            <th></th>
            <th>Propriétaire (Bailleur)</th>
            <th>Locataire</th>
        </tr>
        <tr>
            <td><strong>Nom</strong></td>
            <td>{$owner->getName()}</td>
            <td>{$tenant->getName()}</td>
        </tr>
        <tr>
            <td><strong>Email</strong></td>
            <td>{$owner->getEmail()}</td>
            <td>{$tenant->getEmail()}</td>
        </tr>
        <tr>
            <td><strong>Téléphone</strong></td>
            <td>{$owner->getPhone()}</td>
            <td>{$tenant->getPhone()}</td>
        </tr>
    </table>

    <h2>2. OBJET DU CONTRAT</h2>
    <p>Le propriétaire met en location le bien suivant :</p>
    <table>
        <tr><th>Bien</th><td>{$property->getTitleFr()}</td></tr>
        <tr><th>Type</th><td>{$property->getType()}</td></tr>
        <tr><th>Adresse</th><td>{$property->getAddress()}, {$property->getNeighborhood()}, {$city?->getName()}</td></tr>
        <tr><th>Surface</th><td>{$property->getSurface()} m²</td></tr>
        <tr><th>Pièces</th><td>{$property->getRooms()} pièce(s), {$property->getBedrooms()} chambre(s)</td></tr>
        <tr><th>Meublé</th><td>{$this->boolToFr($property->isFurnished())}</td></tr>
    </table>

    <h2>3. DURÉE</h2>
    <table>
        <tr><th>Date de début</th><td>{$startDate}</td></tr>
        <tr><th>Date de fin</th><td>{$endDate}</td></tr>
    </table>

    <h2>4. CONDITIONS FINANCIÈRES</h2>
    <table>
        <tr><th>Loyer mensuel</th><td class="amount">{$monthlyRent} FCFA</td></tr>
        <tr><th>Caution</th><td class="amount">{$deposit} FCFA</td></tr>
    </table>

    <h2>5. CONDITIONS PARTICULIÈRES</h2>
    <p>{$terms}</p>

    <h2>6. SIGNATURES</h2>
    <p>Fait à {$cityName}, le {$today}</p>

    <div class="signature-row">
        <div class="signature-col">
            <p><strong>Le Propriétaire</strong></p>
            <p>{$owner->getName()}</p>
            <div class="signature-line">Signature</div>
        </div>
        <div class="signature-col">
            <p><strong>Le Locataire</strong></p>
            <p>{$tenant->getName()}</p>
            <div class="signature-line">Signature</div>
        </div>
    </div>

    <div class="footer">
        <p>TogoLogement &copy; {$this->currentYear()} - Contrat généré automatiquement</p>
        <p>Ce document a une valeur contractuelle entre les deux parties.</p>
    </div>
</body>
</html>
HTML;
    }

    private function boolToFr(bool $value): string
    {
        return $value ? 'Oui' : 'Non';
    }

    private function currentYear(): string
    {
        return (new \DateTime())->format('Y');
    }
}
