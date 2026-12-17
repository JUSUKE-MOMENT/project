import { useState } from "react";
import { Copy, RefreshCw } from "lucide-react";
import {
  generatePassword,
  generatePhrase,
  type Settings,
  type PhraseSettings,
} from "../model/usePasswordGenerator";
import styles from "./PasswordGenerator.module.scss";

const initial: Settings = {
  length: 16,
  uppercase: true,
  lowercase: true,
  numbers: true,
  symbols: true,
  minNumbers: 1,
  minSymbols: 1,
  ambiguous: false,
};
const initialPhrase: PhraseSettings = {
  count: 5,
  separator: "-",
  capitalize: false,
  number: false,
};

export const PasswordGenerator = () => {
  const [settings, setSettings] = useState(initial);
  const [phrase, setPhrase] = useState(initialPhrase);
  const [mode, setMode] = useState<"password" | "passphrase">("password");
  const [result, setResult] = useState(() => generatePassword(initial));
  const [message, setMessage] = useState("");

  const updatePassword = (next: Settings) => {
    const minimum =
      (next.uppercase ? 1 : 0) +
      (next.lowercase ? 1 : 0) +
      (next.numbers ? Math.max(1, next.minNumbers) : 0) +
      (next.symbols ? Math.max(1, next.minSymbols) : 0);
    if (minimum > next.length || minimum === 0) return;
    setSettings(next);
    setResult(generatePassword(next));
    setMessage("");
  };
  const updatePhrase = (next: PhraseSettings) => {
    setPhrase(next);
    setResult(generatePhrase(next));
    setMessage("");
  };
  const switchMode = (next: "password" | "passphrase") => {
    setMode(next);
    setResult(
      next === "password" ? generatePassword(settings) : generatePhrase(phrase),
    );
    setMessage("");
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(result);
      setMessage("Copied");
    } catch {
      setMessage("Could not copy");
    }
  };
  const toggle = (
    key: "uppercase" | "lowercase" | "numbers" | "symbols" | "ambiguous",
    label: string,
  ) => (
    <label className={styles.check}>
      <input
        type="checkbox"
        checked={settings[key]}
        onChange={(event) =>
          updatePassword({ ...settings, [key]: event.target.checked })
        }
      />
      {label}
    </label>
  );
  return (
    <section className={styles.container} aria-label="Password generator">
      <h1>Generate a secure password</h1>
      <p className={styles.description}>
        Create a password or passphrase locally in your browser.
      </p>
      <div className={styles.modes} aria-label="Generator mode">
        <button
          type="button"
          aria-pressed={mode === "password"}
          onClick={() => switchMode("password")}
        >
          Password
        </button>
        <button
          type="button"
          aria-pressed={mode === "passphrase"}
          onClick={() => switchMode("passphrase")}
        >
          Passphrase
        </button>
      </div>
      <div className={styles.result}>
        <output>{result}</output>
        <button
          type="button"
          aria-label="Generate again"
          title="Generate again"
          onClick={() => {
            setResult(
              mode === "password"
                ? generatePassword(settings)
                : generatePhrase(phrase),
            );
            setMessage("");
          }}
        >
          <RefreshCw size={20} />
        </button>
        <button
          type="button"
          aria-label="Copy result"
          title="Copy result"
          onClick={copy}
        >
          <Copy size={20} />
        </button>
      </div>
      <div className={styles.feedback} role="status">
        {message}
      </div>
      {mode === "password" ? (
        <div className={styles.settings}>
          <label className={styles.range}>
            Length <strong>{settings.length}</strong>
            <input
              type="range"
              min="8"
              max="64"
              value={settings.length}
              onChange={(event) =>
                updatePassword({
                  ...settings,
                  length: Number(event.target.value),
                })
              }
            />
          </label>
          <div className={styles.grid}>
            {toggle("uppercase", "Uppercase (A–Z)")}
            {toggle("lowercase", "Lowercase (a–z)")}
            {toggle("numbers", "Numbers (0–9)")}
            {toggle("symbols", "Special characters")}
            {toggle("ambiguous", "Exclude ambiguous characters")}
          </div>
          <div className={styles.grid}>
            <label>
              Minimum numbers{" "}
              <input
                type="number"
                min="0"
                max={settings.length}
                disabled={!settings.numbers}
                value={settings.minNumbers}
                onChange={(event) =>
                  updatePassword({
                    ...settings,
                    minNumbers: Math.max(
                      0,
                      Math.min(
                        settings.length,
                        Math.trunc(Number(event.target.value)),
                      ),
                    ),
                  })
                }
              />
            </label>
            <label>
              Minimum special characters{" "}
              <input
                type="number"
                min="0"
                max={settings.length}
                disabled={!settings.symbols}
                value={settings.minSymbols}
                onChange={(event) =>
                  updatePassword({
                    ...settings,
                    minSymbols: Math.max(
                      0,
                      Math.min(
                        settings.length,
                        Math.trunc(Number(event.target.value)),
                      ),
                    ),
                  })
                }
              />
            </label>
          </div>
        </div>
      ) : (
        <div className={styles.settings}>
          <label className={styles.range}>
            Words <strong>{phrase.count}</strong>
            <input
              type="range"
              min="3"
              max="16"
              value={phrase.count}
              onChange={(event) =>
                updatePhrase({ ...phrase, count: Number(event.target.value) })
              }
            />
          </label>
          <label>
            Word separator{" "}
            <input
              type="text"
              value={phrase.separator}
              maxLength={5}
              onChange={(event) =>
                updatePhrase({
                  ...phrase,
                  separator: event.target.value.slice(0, 5),
                })
              }
            />
          </label>
          <label className={styles.check}>
            <input
              type="checkbox"
              checked={phrase.capitalize}
              onChange={(event) =>
                updatePhrase({ ...phrase, capitalize: event.target.checked })
              }
            />
            Capitalize words
          </label>
          <label className={styles.check}>
            <input
              type="checkbox"
              checked={phrase.number}
              onChange={(event) =>
                updatePhrase({ ...phrase, number: event.target.checked })
              }
            />
            Include a number
          </label>
        </div>
      )}
    </section>
  );
};
