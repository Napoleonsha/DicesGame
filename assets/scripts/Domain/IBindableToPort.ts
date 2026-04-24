export interface IBindableToPort<TPort> {
    bind(port: TPort): void;
    unbind(): void;
}
