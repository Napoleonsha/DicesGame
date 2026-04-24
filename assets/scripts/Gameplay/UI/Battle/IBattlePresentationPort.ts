import { IReadonlyDomainEventBus, IReadonlyDomainInputRequestBus } from "Game/Domain";
import { BattleDomainEvent } from "Game/Gameplay/BattleDomainEvents";
import { BattleInputRequest } from "Game/Gameplay/BattleInputRequests";

export interface IBattlePresentationPort {
    get domainEvents(): IReadonlyDomainEventBus<BattleDomainEvent>;
    get inputRequests(): IReadonlyDomainInputRequestBus<BattleInputRequest>;
}
