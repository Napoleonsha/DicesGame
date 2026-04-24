export interface IScreenModule<TPort> {
    attach(port: TPort): void;
    detach(): void;
}
