import { useEffect, useRef, useState } from "react";
import { matchesTopic, validateFilter, validateTopic } from "./mqtt.js";
import "./tools.css";

const INITIAL_SENSORS = [
  {
    id: "temperature",
    name: "Temperature",
    topic: "home/living-room/temperature",
    value: 22.4,
    unit: "°C",
    min: 10,
    max: 40,
    color: "#528b64",
  },
  {
    id: "humidity",
    name: "Humidity",
    topic: "home/living-room/humidity",
    value: 46,
    unit: "%",
    min: 0,
    max: 100,
    color: "#6d87b4",
  },
  {
    id: "pressure",
    name: "Air pressure",
    topic: "home/outside/pressure",
    value: 1013,
    unit: "hPa",
    min: 950,
    max: 1050,
    color: "#c48a4e",
  },
];

const INITIAL_MESSAGES = [
  {
    id: 1,
    topic: "home/living-room/temperature",
    payload: '{"value":22.4,"unit":"°C"}',
    qos: 0,
    retained: false,
    timestamp: new Date().toLocaleTimeString(),
  },
  {
    id: 2,
    topic: "home/living-room/humidity",
    payload: '{"value":46,"unit":"%"}',
    qos: 1,
    retained: false,
    timestamp: new Date().toLocaleTimeString(),
  },
];

function Sparkline({ values, color }) {
  const points = values
    .map((value, index) => {
      const x = values.length < 2 ? 0 : (index / (values.length - 1)) * 100;
      const min = Math.min(...values);
      const max = Math.max(...values);
      const range = max - min || 1;
      const y = 28 - ((value - min) / range) * 22;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg
      className="tool-sparkline"
      viewBox="0 0 100 32"
      role="img"
      aria-label="Recent simulated reading trend"
    >
      <polyline points={points} fill="none" stroke={color} strokeWidth="2" />
    </svg>
  );
}

function ToolHeader({ eyebrow, title, description, children }) {
  return (
    <div className="tool-page-header">
      <div>
        <div className="tool-eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {children}
    </div>
  );
}

function MqttPlayground({ messages, onPublish, onClear }) {
  const [topic, setTopic] = useState("home/living-room/temperature");
  const [payload, setPayload] = useState('{"value":22.4,"unit":"°C"}');
  const [qos, setQos] = useState("0");
  const [retained, setRetained] = useState(false);
  const [filter, setFilter] = useState("home/#");
  const [format, setFormat] = useState("json");
  const [error, setError] = useState("");

  function handlePublish(event) {
    event.preventDefault();
    const topicError = validateTopic(topic);
    if (topicError) {
      setError(topicError);
      return;
    }
    if (new TextEncoder().encode(payload).length > 8_192) {
      setError("Sandbox payloads must be at most 8 KB.");
      return;
    }
    if (format === "json") {
      try {
        JSON.parse(payload);
      } catch {
        setError("That payload is not valid JSON. Check the formatting and try again.");
        return;
      }
    }
    onPublish({ topic, payload, qos: Number(qos), retained });
    setError("");
  }

  const filteredMessages = messages
    .filter((message) => matchesTopic(filter, message.topic))
    .slice()
    .reverse();

  return (
    <>
      <ToolHeader
        eyebrow="BROWSER TOOL · MQTT"
        title="MQTT message tester"
        description="Practice publishing and subscribing with a safe, in-browser message sandbox."
      >
        <span className="sandbox-pill"><i /> Local sandbox</span>
      </ToolHeader>
      <div className="sandbox-notice">
        <strong>Nothing leaves this browser.</strong> This playground simulates MQTT
        topics and messages locally; it does not connect to a broker or a device.
      </div>
      <div className="mqtt-layout">
        <form className="tool-panel mqtt-publish-panel" onSubmit={handlePublish}>
          <div className="tool-panel-heading">
            <div><span className="panel-step">01</span><h2>Publish a message</h2></div>
            <span className="panel-caption">SIMULATED</span>
          </div>
          <label className="tool-label" htmlFor="mqtt-topic">Topic</label>
          <input
            id="mqtt-topic"
            className="tool-input topic-input"
            value={topic}
            onChange={(event) => setTopic(event.target.value)}
            placeholder="home/room/sensor"
            maxLength={1024}
            autoComplete="off"
          />
          <div className="payload-label-row">
            <label className="tool-label" htmlFor="mqtt-payload">Payload</label>
            <select
              className="tool-select format-select"
              aria-label="Payload format"
              value={format}
              onChange={(event) => setFormat(event.target.value)}
            >
              <option value="json">JSON</option>
              <option value="text">Plain text</option>
            </select>
          </div>
          <textarea
            id="mqtt-payload"
            className="tool-input payload-input"
            value={payload}
            onChange={(event) => setPayload(event.target.value)}
            placeholder="Write a message..."
            rows={5}
            maxLength={8192}
            spellCheck={false}
          />
          <div className="mqtt-options">
            <label className="tool-label qos-label" htmlFor="mqtt-qos">QoS</label>
            <select
              id="mqtt-qos"
              className="tool-select"
              value={qos}
              onChange={(event) => setQos(event.target.value)}
            >
              <option value="0">0 · At most once</option>
              <option value="1">1 · At least once</option>
              <option value="2">2 · Exactly once</option>
            </select>
            <label className="check-label">
              <input
                type="checkbox"
                checked={retained}
                onChange={(event) => setRetained(event.target.checked)}
              />
              Retained
            </label>
          </div>
          {error && <p className="tool-error" role="alert">{error}</p>}
          <button type="submit" className="tool-primary-button">Publish to sandbox <span>↗</span></button>
          <p className="tool-footnote">QoS and retained settings are shown as message metadata only.</p>
        </form>

        <section className="tool-panel mqtt-receive-panel" aria-label="MQTT message receiver">
          <div className="tool-panel-heading">
            <div><span className="panel-step">02</span><h2>Subscribe &amp; inspect</h2></div>
            <span className="listening-indicator"><i /> Listening</span>
          </div>
          <label className="tool-label" htmlFor="mqtt-filter">Subscription filter</label>
          <div className="filter-input-row">
            <input
              id="mqtt-filter"
              className="tool-input"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              placeholder="home/+/temperature"
              maxLength={1024}
              autoComplete="off"
            />
            <span className="filter-active-badge">Active</span>
          </div>
          <p className="filter-help">Try <code>+</code> for one level or <code>#</code> for all remaining levels.</p>
          {validateFilter(filter) ? (
            <div className="empty-messages filter-error">{validateFilter(filter)}</div>
          ) : filteredMessages.length === 0 ? (
            <div className="empty-messages">No messages match this filter yet. Publish one to try it out.</div>
          ) : (
            <div className="message-list" aria-live="polite">
              {filteredMessages.map((message) => (
                <article className="message-item" key={message.id}>
                  <div className="message-meta">
                    <code>{message.topic}</code>
                    <span>{message.timestamp}</span>
                  </div>
                  <pre>{message.payload}</pre>
                  <div className="message-tags">
                    <span>QoS {message.qos}</span>
                    {message.retained && <span>Retained</span>}
                    <span className="delivered-tag">Delivered locally</span>
                  </div>
                </article>
              ))}
            </div>
          )}
          <button type="button" className="text-button clear-button" onClick={onClear}>Clear message history</button>
        </section>
      </div>
    </>
  );
}

function SensorSimulator({ sensors, running, history, onChange, onGenerate, onToggle, onPublishAll }) {
  return (
    <>
      <ToolHeader
        eyebrow="BROWSER TOOL · SENSORS"
        title="Sensor simulator"
        description="Adjust virtual sensors or let them drift naturally to create sample data."
      >
        <button type="button" className={`simulation-button ${running ? "simulation-running" : ""}`} onClick={onToggle}>
          <span>{running ? "Ⅱ" : "▶"}</span>{running ? "Pause simulation" : "Start simulation"}
        </button>
      </ToolHeader>
      <div className="sandbox-notice">
        <strong>Made for exploring.</strong> These are generated sample readings—not measurements
        from a physical sensor.
      </div>
      <div className="sensor-toolbar">
        <div className="sensor-live-status"><i className={running ? "pulse-dot" : ""} />{running ? "Generating a new sample every 2 seconds" : "Simulation paused"}</div>
        <div className="sensor-toolbar-actions">
          <button type="button" className="tool-secondary-button" onClick={onGenerate}>Generate sample</button>
          <button type="button" className="tool-secondary-button" onClick={onPublishAll}>Send readings to MQTT sandbox</button>
        </div>
      </div>
      <div className="sensor-grid">
        {sensors.map((sensor) => (
          <article className="tool-panel sensor-card" key={sensor.id} style={{ "--sensor-color": sensor.color }}>
            <div className="sensor-card-heading">
              <span className={`sensor-symbol sensor-symbol-${sensor.id}`}>{sensor.id === "temperature" ? "°" : sensor.id === "humidity" ? "◌" : "↗"}</span>
              <span className="sensor-sample-label">SIMULATED</span>
            </div>
            <div className="sensor-reading">{sensor.value}<span>{sensor.unit}</span></div>
            <h2>{sensor.name}</h2>
            <Sparkline values={history[sensor.id]} color={sensor.color} />
            <div className="sensor-range-labels"><span>{sensor.min}{sensor.unit}</span><span>{sensor.max}{sensor.unit}</span></div>
            <label className="tool-label" htmlFor={`sensor-${sensor.id}`}>Set sample value</label>
            <div className="sensor-slider-row">
              <input
                id={`sensor-${sensor.id}`}
                type="range"
                min={sensor.min}
                max={sensor.max}
                step={sensor.id === "pressure" ? 1 : 0.1}
                value={sensor.value}
                onChange={(event) => onChange(sensor.id, Number(event.target.value))}
                style={{ "--sensor-color": sensor.color }}
              />
              <output htmlFor={`sensor-${sensor.id}`}>{sensor.value}{sensor.unit}</output>
            </div>
            <div className="sensor-topic">Topic <code>{sensor.topic}</code></div>
          </article>
        ))}
      </div>
      <p className="simulator-note">Readings are temporary and stay in this browser tab. They are not saved or sent anywhere.</p>
    </>
  );
}

function DataDashboard({ sensors, history, messages, running }) {
  const lastMessage = messages[messages.length - 1];
  return (
    <>
      <ToolHeader
        eyebrow="BROWSER TOOL · DATA"
        title="IoT data dashboard"
        description="A live view of the sample sensor stream shared with the simulator."
      >
        <span className={`sandbox-pill ${running ? "sandbox-live" : ""}`}><i />{running ? "Simulation live" : "Sample data"}</span>
      </ToolHeader>
      <div className="sandbox-notice">
        <strong>Sample data only.</strong> This dashboard visualizes the browser-based sensor simulator;
        it does not connect to real devices or save data.
      </div>
      <div className="data-summary-grid">
        <article className="data-summary-card"><span>Active sensors</span><strong>{sensors.length}<small> / {sensors.length}</small></strong><i className="summary-rule summary-rule-green" /></article>
        <article className="data-summary-card"><span>Readings in session</span><strong>{history[sensors[0].id].length}<small> samples</small></strong><i className="summary-rule summary-rule-blue" /></article>
        <article className="data-summary-card"><span>Messages in sandbox</span><strong>{messages.length}<small> messages</small></strong><i className="summary-rule summary-rule-orange" /></article>
        <article className="data-summary-card"><span>Latest update</span><strong className="data-update">{lastMessage?.timestamp ?? "Waiting"}<small> local time</small></strong><i className="summary-rule summary-rule-purple" /></article>
      </div>
      <section className="tool-panel dashboard-chart-panel">
        <div className="tool-panel-heading dashboard-panel-heading">
          <div><div className="tool-eyebrow">LIVE PREVIEW</div><h2>Sensor readings</h2></div>
          <span className="dashboard-time-range">Recent samples</span>
        </div>
        <div className="reading-table">
          <div className="reading-table-header"><span>Sensor</span><span>Topic</span><span>Latest value</span><span>Trend</span></div>
          {sensors.map((sensor) => (
            <div className="reading-table-row" key={sensor.id}>
              <span className="reading-sensor-name"><i style={{ background: sensor.color }} />{sensor.name}</span>
              <code>{sensor.topic}</code>
              <strong>{sensor.value}<small>{sensor.unit}</small></strong>
              <Sparkline values={history[sensor.id]} color={sensor.color} />
            </div>
          ))}
        </div>
      </section>
      <section className="tool-panel activity-panel">
        <div className="tool-panel-heading dashboard-panel-heading">
          <div><div className="tool-eyebrow">LOCAL SANDBOX</div><h2>Recent MQTT messages</h2></div>
          <span className="activity-count">{messages.length} total</span>
        </div>
        {messages.length === 0 ? (
          <p className="empty-messages">No messages yet. Send sample readings from the simulator or publish a message in the MQTT tester.</p>
        ) : (
          <div className="dashboard-message-list">
            {messages.slice(-5).reverse().map((message) => (
              <div className="dashboard-message-row" key={message.id}>
                <span className="message-pulse" />
                <code>{message.topic}</code>
                <span className="dashboard-message-value">{message.payload}</span>
                <time>{message.timestamp}</time>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

const TOOL_TABS = [
  ["MQTT tester", "MQTT"],
  ["Sensor simulator", "SIM"],
  ["Data dashboard", "DATA"],
];

export default function IoTTools() {
  const [activeTool, setActiveTool] = useState("MQTT tester");
  const [sensors, setSensors] = useState(INITIAL_SENSORS);
  const sensorRef = useRef(INITIAL_SENSORS);
  const [history, setHistory] = useState(() =>
    Object.fromEntries(
      INITIAL_SENSORS.map((sensor) => [
        sensor.id,
        Array.from({ length: 14 }, (_, index) =>
          Number((sensor.value + Math.sin(index * 0.75) * (sensor.max - sensor.min) * 0.035).toFixed(1)),
        ),
      ]),
    ),
  );
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [running, setRunning] = useState(false);

  function appendReadings(nextSensors) {
    sensorRef.current = nextSensors;
    setSensors(nextSensors);
    setHistory((current) =>
      Object.fromEntries(
        nextSensors.map((sensor) => [
          sensor.id,
          [...current[sensor.id], sensor.value].slice(-24),
        ]),
      ),
    );
  }

  function publishMessage(message) {
    setMessages((current) => [
      ...current.slice(-99),
      { ...message, id: Date.now() + Math.random(), timestamp: new Date().toLocaleTimeString() },
    ]);
  }

  function generateSample() {
    const nextSensors = sensorRef.current.map((sensor) => {
      const spread = (sensor.max - sensor.min) * 0.07;
      const value = Math.min(
        sensor.max,
        Math.max(sensor.min, sensor.value + (Math.random() - 0.5) * spread),
      );
      return {
        ...sensor,
        value: Number(value.toFixed(sensor.id === "pressure" ? 0 : 1)),
      };
    });
    appendReadings(nextSensors);
  }

  function updateSensor(id, value) {
    const nextSensors = sensorRef.current.map((sensor) =>
      sensor.id === id ? { ...sensor, value } : sensor,
    );
    appendReadings(nextSensors);
  }

  function publishSensorReadings() {
    for (const sensor of sensorRef.current) {
      publishMessage({
        topic: sensor.topic,
        payload: JSON.stringify({ value: sensor.value, unit: sensor.unit }),
        qos: 0,
        retained: false,
      });
    }
  }

  useEffect(() => {
    if (!running) return undefined;
    const intervalId = window.setInterval(generateSample, 2_000);
    return () => window.clearInterval(intervalId);
  }, [running]);

  return (
    <div className="iot-tools-page">
      <div className="tools-intro">
        <div className="tools-intro-icon">✳</div>
        <div><strong>Free IoT tools, right in your browser.</strong><span>No account, device, or software installation required.</span></div>
        <span className="browser-only-badge">Browser only</span>
      </div>
      <div className="tool-tabs" role="tablist" aria-label="IoT browser tools">
        {TOOL_TABS.map(([label, badge]) => (
          <button
            type="button"
            role="tab"
            aria-selected={activeTool === label}
            className={`tool-tab ${activeTool === label ? "tool-tab-active" : ""}`}
            key={label}
            onClick={() => setActiveTool(label)}
          >
            <span className="tool-tab-badge">{badge}</span>{label}
          </button>
        ))}
      </div>
      <div className="tool-view" role="tabpanel">
        {activeTool === "MQTT tester" && (
          <MqttPlayground
            messages={messages}
            onPublish={publishMessage}
            onClear={() => setMessages([])}
          />
        )}
        {activeTool === "Sensor simulator" && (
          <SensorSimulator
            sensors={sensors}
            running={running}
            history={history}
            onChange={updateSensor}
            onGenerate={generateSample}
            onToggle={() => setRunning((current) => !current)}
            onPublishAll={publishSensorReadings}
          />
        )}
        {activeTool === "Data dashboard" && (
          <DataDashboard sensors={sensors} history={history} messages={messages} running={running} />
        )}
      </div>
      <footer className="tools-footer">
        <span>Everything here is a local demo. Your data stays in this tab and clears when you refresh.</span>
        <span>Built for learning · Not connected to real devices</span>
      </footer>
    </div>
  );
}
