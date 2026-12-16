import { useState } from "react";
import type { Dispatch, SetStateAction } from "react";

type PhoneAppProps = {
  phoneNumber: string;
  onPhoneNumberChange: Dispatch<SetStateAction<string>>;
  callHistory: string[];
  onCall: (number: string) => string;
};

const WEB_NUMBER_KEY = "aow-web-phone-number";
const WEB_NUMBER_PATTERN = /^\+1 \(202\) 555-01\d{2}$/;
const dtmfFrequencies: Record<string, number[]> = {
  "1": [697, 1209], "2": [697, 1336], "3": [697, 1477],
  "4": [770, 1209], "5": [770, 1336], "6": [770, 1477],
  "7": [852, 1209], "8": [852, 1336], "9": [852, 1477],
  "*": [941, 1209], "0": [941, 1336], "#": [941, 1477],
};

function createWebNumber(): string {
  const suffix = String(Math.floor(Math.random() * 100)).padStart(2, "0");
  return `+1 (202) 555-01${suffix}`;
}

function loadWebNumber(): { number: string; persisted: boolean } {
  const generated = createWebNumber();
  try {
    const saved = window.localStorage.getItem(WEB_NUMBER_KEY);
    if (saved && WEB_NUMBER_PATTERN.test(saved)) return { number: saved, persisted: true };
    window.localStorage.setItem(WEB_NUMBER_KEY, generated);
    return { number: generated, persisted: true };
  } catch {
    return { number: generated, persisted: false };
  }
}

function playDtmf(key: string) {
  try {
    const audio = new window.AudioContext();
    dtmfFrequencies[key].forEach((frequency) => {
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.frequency.value = frequency;
      gain.gain.value = 0.035;
      oscillator.connect(gain);
      gain.connect(audio.destination);
      oscillator.start();
      oscillator.stop(audio.currentTime + 0.12);
    });
    window.setTimeout(() => void audio.close(), 180);
  } catch {
    // Audio is optional; keypad input still works without it.
  }
}

function PhoneApp({ phoneNumber, onPhoneNumberChange, callHistory, onCall }: PhoneAppProps) {
  const [webNumber] = useState(loadWebNumber);
  const [callFeedback, setCallFeedback] = useState("");
  const [demoFeedback, setDemoFeedback] = useState("");

  return (
    <div className="dialer phone-app">
      <section className="web-number-card" aria-label="Número web asignado">
        <div>
          <small>MI NÚMERO WEB</small>
          <strong>{webNumber.number}</strong>
        </div>
        <button onClick={() => onPhoneNumberChange(webNumber.number)}>Usar</button>
        <small className={webNumber.persisted ? "phone-storage-state" : "phone-storage-state phone-storage-warning"} role="status">
          {webNumber.persisted
            ? "Número ficticio guardado en este navegador."
            : "No se pudo guardar; este número solo durará en esta sesión."}
        </small>
      </section>

      <div className="dial-display" aria-live="polite">{phoneNumber || "Introduce un número"}</div>
      <div className="dial-grid">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"].map((key) => (
          <button key={key} onClick={() => { onPhoneNumberChange((value) => value + key); playDtmf(key); }}>
            {key}
          </button>
        ))}
      </div>
      <div className="phone-actions">
        <button className="call-button" onClick={() => setCallFeedback(onCall(phoneNumber))} aria-label="Registrar llamada simulada">📞</button>
        <button className="clear-number" onClick={() => onPhoneNumberChange("")}>Borrar</button>
      </div>
      {callFeedback && <small className="phone-feedback" role="status">{callFeedback}</small>}
      <small className="muted">Llamadas simuladas · No conecta con redes telefónicas</small>

      <div className="phone-shortcuts">
        <strong>Número de emergencia de referencia</strong>
        <button className="emergency-shortcut" onClick={() => onPhoneNumberChange("911")}>
          <span>911</span><small>Solo referencia · no realiza llamadas</small>
        </button>
        <p>Este navegador no puede contactar emergencias. Si necesitas ayuda, usa un teléfono real.</p>
      </div>

      <div className="phone-shortcuts">
        <strong>Códigos de demostración</strong>
        <p>Son códigos ficticios que solo muestran mensajes en esta simulación; no abren ajustes ni consultan el dispositivo.</p>
        <div className="demo-code-list">
          <button onClick={() => { onPhoneNumberChange("*#WEB#"); setDemoFeedback("Código seleccionado: el número asignado se guarda solo en este navegador."); }}>Cargar *#WEB# · Info web</button>
          <button onClick={() => { onPhoneNumberChange("*#DEMO#"); setDemoFeedback("Código seleccionado: diagnóstico solo visual, sin acceso al hardware."); }}>Cargar *#DEMO# · Diagnóstico visual</button>
        </div>
        {demoFeedback && <small className="phone-feedback" role="status">{demoFeedback}</small>}
      </div>

      <div className="call-history">
        <b>Historial reciente</b>
        {callHistory.length
          ? callHistory.map((call) => <small key={call}>{call}</small>)
          : <small>Sin llamadas todavía</small>}
      </div>
    </div>
  );
}

export default PhoneApp;
