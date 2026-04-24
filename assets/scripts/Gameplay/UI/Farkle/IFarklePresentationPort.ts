import type { IReadonlyDomainEventBus, IReadonlyDomainInputRequestBus } from "../../../Domain";
import type { FarkleDomainEvent } from "../../States/Farkle/FarkleDomainEvents";
import type { FarkleInputRequest } from "../../States/Farkle/FarkleInputRequests";

export interface IFarklePresentationPort {
    get domainEvents(): IReadonlyDomainEventBus<FarkleDomainEvent>;
    get inputRequests(): IReadonlyDomainInputRequestBus<FarkleInputRequest>;
}
