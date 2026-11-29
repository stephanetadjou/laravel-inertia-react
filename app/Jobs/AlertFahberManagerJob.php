<?php

namespace App\Jobs;

use App\Models\Store;
use App\Services\FahberAuth;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

/** Alerte WhatsApp au gérant (RDV pris ou annulé sur ConnectlyX), en file pour ne pas ralentir la réponse. */
class AlertFahberManagerJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    public function __construct(public int $storeId, public string $reason, public string $clientName, public string $clientPhone) {}

    public function handle(): void
    {
        FahberAuth::alertManager(Store::with('organization')->find($this->storeId), $this->reason, $this->clientName, $this->clientPhone);
    }
}
