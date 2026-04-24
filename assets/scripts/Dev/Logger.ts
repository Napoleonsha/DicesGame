import { RichText } from "cc";

export class Logger {
    static view: RichText | null = null;
    static maxLines = 50;
    private static lines: string[] = [];

    static log(...args: unknown[]) {
        console.log(...args);
        this.push("", args);
    }

    static warn(...args: unknown[]) {
        console.warn(...args);
        this.push("yellow", args);
    }

    static error(...args: unknown[]) {
        console.error(...args);
        this.push("red", args);
    }

    private static push(color: string, args: readonly unknown[]) {
        if (!this.view) return;

        const text = args
            .map((v) => {
                try {
                    return typeof v === "string" ? v : JSON.stringify(v);
                } catch {
                    return String(v);
                }
            })
            .join(" ");

        // IMPORTANT: escape RichText-breaking characters
        const safeText = this.escape(text);

        // Wrap with color tag
        this.lines.push(`<color=${color}>${safeText}</color>`);

        if (this.lines.length > this.maxLines) {
            this.lines = this.lines.slice(-this.maxLines);
        }

        this.view.string = this.lines.join("\n\n");
    }

    private static escape(text: string): string {
        return text.replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }
}
