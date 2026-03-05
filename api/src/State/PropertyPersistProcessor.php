<?php

namespace App\State;

use ApiPlatform\Metadata\Operation;
use ApiPlatform\State\ProcessorInterface;
use App\Entity\Property;
use Symfony\Bundle\SecurityBundle\Security;

class PropertyPersistProcessor implements ProcessorInterface
{
    public function __construct(
        private ProcessorInterface $persistProcessor,
        private Security $security,
    ) {
    }

    public function process(mixed $data, Operation $operation, array $uriVariables = [], array $context = []): mixed
    {
        if ($data instanceof Property) {
            $user = $this->security->getUser();

            // Auto-assign owner for ROLE_OWNER creating a property
            if ($user && in_array('ROLE_OWNER', $user->getRoles()) && !$data->getOwner()) {
                $data->setOwner($user);

                // Auto-fill contact from owner profile if empty
                if (!$data->getContactName()) {
                    $data->setContactName($user->getName());
                }
                if (!$data->getContactPhone() && $user->getPhone()) {
                    $data->setContactPhone($user->getPhone());
                }
                if (!$data->getContactEmail()) {
                    $data->setContactEmail($user->getEmail());
                }
            }
        }

        return $this->persistProcessor->process($data, $operation, $uriVariables, $context);
    }
}
