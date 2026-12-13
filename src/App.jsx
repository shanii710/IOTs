import { useMemo, useState } from "react";
import IoTTools from "./IoTTools.jsx";

const initialDevices = [
  {
    id: "purifier",
    name: "Air purifier",
    room: "Living room",
    type: "Climate",
    detail: "Breathe easier, automatically",
    value: "Good",
    metric: "air quality",
    icon: "air",
    color: "mint",
    active: true,
    online: true,
    power: 42,
  },
  {
    id: "lamp",
    name: "Smart lamp",
    room: "Bedroom",
    type: "Lighting",
    detail: "Warm light for winding down",
    value: "72%",
    metric: "brightness",
    icon: "lamp",
    color: "peach",
    active: true,
    online: true,
    power: 9,
  },
  {
    id: "leak",
    name: "Leak sensor",
    room: "Laundry room",
    type: "Safety",
    detail: "Protecting your home, 24/7",
    value: "Dry",
    metric: "floor status",
    icon: "drop",
    color: "blue",
    active: false,
    online: false,
    power: 0,
  },
];

function Icon({ name, size = 20, className = "" }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /></>,
    devices: <><rect x="3" y="4" width="18" height="13" rx="2" /><path d="M8 21h8M12 17v4" /></>,
    tools: <><path d="m14.7 6.3 3-3a5 5 0 0 1-6.4 6.4l-7.5 7.5a2.1 2.1 0 0 0 3 3l7.5-7.5a5 5 0 0 0 6.4-6.4l-3 3-3-3Z" /></>,
    rooms: <><path d="m3 10 9-7 9 7" /><path d="M5 9v12h14V9M9 21v-7h6v7" /></>,
    activity: <><path d="M3 12h4l3-8 4 16 3-8h4" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.4.8l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.4-.8l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.7l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.4-.8l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.4.8l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.7Z" transform="translate(-1 -1) scale(1.08)" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></>,
    arrow: <><path d="M7 17 17 7M7 7h10v10" /></>,
    air: <><path d="M3 8h12a3 3 0 1 0-3-3" /><path d="M2 12h17a3 3 0 1 1-3 3" /><path d="M4 16h6a3 3 0 1 1-3 3" /></>,
    lamp: <><path d="M9 18h6m-5 3h4" /><path d="M12 2a7 7 0 0 0-4 12.75c.6.4 1 1 1 1.75h6c0-.75.4-1.35 1-1.75A7 7 0 0 0 12 2Z" /></>,
    drop: <><path d="M12 2.7S5.5 10 5.5 14.5a6.5 6.5 0 0 0 13 0C18.5 10 12 2.7 12 2.7Z" /><path d="M9 15a3 3 0 0 0 3 3" /></>,
    bolt: <path d="m13 2-3 8h7l-6 12 1-9H5l8-11Z" />,
    wifi: <><path d="M5 9a11 11 0 0 1 14 0M8 12a6.5 6.5 0 0 1 8 0m-5 3a2 2 0 0 1 2 0" /><circle cx="12" cy="18" r="1" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
  };

  return (
    <svg
      aria-hidden="true"
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

function Toggle({ checked, onChange, label, disabled = false }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      aria-label={label}
      onClick={onChange}
      className={`switch ${checked ? "switch-on" : ""}`}
    >
      <span />
    </button>
  );
}

function DeviceIcon({ icon }) {
  return (
    <div className={`device-icon device-icon-${icon}`}>
      <Icon name={icon} size={25} />
    </div>
  );
}

function App() {
  const [devices, setDevices] = useState(initialDevices);
  const [filter, setFilter] = useState("All devices");
  const [activeNav, setActiveNav] = useState("Overview");
  const dateLabel = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  const dateWithYear = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
  const onlineCount = devices.filter((device) => device.online).length;
  const activeCount = devices.filter((device) => device.active).length;
  const totalPower = devices.reduce(
    (total, device) => total + (device.active ? device.power : 0),
    0,
  );
  const visibleDevices = useMemo(
    () =>
      devices.filter(
        (device) => filter === "All devices" || device.type === filter,
      ),
    [devices, filter],
  );

  function toggleDevice(id) {
    setDevices((current) =>
      current.map((device) =>
        device.id === id
          ? {
              ...device,
              active: !device.active,
            }
          : device,
      ),
    );
  }

  return (
    <div className="app-shell min-h-screen bg-[#f6f7f5] text-[#242a27]">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="Nestwell home">
          <span className="brand-mark"><span /></span>
          <span>nestwell</span>
        </a>

        <div className="home-switcher">
          <div className="home-avatar"><Icon name="rooms" size={17} /></div>
          <div className="home-copy">
            <span className="eyebrow">YOUR HOME</span>
            <strong>Maple House</strong>
          </div>
          <Icon name="chevron" size={16} className="muted-icon" />
        </div>

        <span className="nav-label">MENU</span>
        <nav className="nav-list" aria-label="Main navigation">
          {[
            ["Overview", "grid"],
            ["Devices", "devices"],
            ["IoT tools", "tools"],
            ["Rooms", "rooms"],
            ["Activity", "activity"],
          ].map(([label, icon]) => (
            <button
              type="button"
              key={label}
              onClick={() => setActiveNav(label)}
              className={`nav-item ${activeNav === label ? "nav-item-active" : ""}`}
            >
              <Icon name={icon} size={19} />
              <span>{label}</span>
              {label === "Devices" && <span className="nav-count">3</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="connection-card">
            <div className="connection-top">
              <span className="connection-dot" />
              <span>{onlineCount === devices.length ? "Everything connected" : `${devices.length - onlineCount} device needs attention`}</span>
            </div>
            <p>{onlineCount === devices.length ? "Your home is looking good." : "Check your devices below."}</p>
            <div className="connection-footer">
              <Icon name="wifi" size={15} />
              <span>Wi-Fi signal</span>
              <strong>Strong</strong>
            </div>
          </div>
          <button
            type="button"
            className={`nav-item settings-link ${activeNav === "Settings" ? "nav-item-active" : ""}`}
            onClick={() => setActiveNav("Settings")}
          >
            <Icon name="settings" size={19} />
            <span>Settings</span>
          </button>
          <button type="button" className="profile-button">
            <span className="profile-avatar">JD</span>
            <span className="profile-copy"><strong>Jamie Davis</strong><small>Home owner</small></span>
            <Icon name="chevron" size={16} className="muted-icon" />
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb"><span>Maple House</span><Icon name="chevron" size={15} /><strong>{activeNav}</strong></div>
          <div className="topbar-actions">
            <span className="today-label">{dateLabel}</span>
            <button type="button" className="icon-button" aria-label="Search">
              <Icon name="search" size={19} />
            </button>
            <button type="button" className="icon-button notification-button" aria-label="Notifications">
              <Icon name="bell" size={19} /><i />
            </button>
          </div>
        </header>

        <div className="page-content">
          <div hidden={activeNav !== "IoT tools"}>
            <IoTTools />
          </div>
          <div hidden={activeNav === "IoT tools"}>
          <section className="welcome-row">
            <div>
              <div className="date-kicker">{dateWithYear}</div>
              <h1>Good morning, Jamie <span className="wave">✳</span></h1>
              <p className="welcome-subtitle">Here’s what’s happening at home today.</p>
            </div>
            <button type="button" className="add-device-button">
              <Icon name="plus" size={17} /> Add a device
            </button>
          </section>

          <section className="summary-grid" aria-label="Home summary">
            <article className="summary-card">
              <div className="summary-heading"><span>Devices online</span><span className="summary-icon summary-icon-green"><Icon name="wifi" size={18} /></span></div>
              <div className="summary-value">{onlineCount}<span> / {devices.length}</span></div>
              <div className="summary-note"><span className="tiny-status" /> All systems looking good</div>
            </article>
            <article className="summary-card">
              <div className="summary-heading"><span>Currently running</span><span className="summary-icon summary-icon-lilac"><Icon name="activity" size={18} /></span></div>
              <div className="summary-value">{activeCount}<span> devices</span></div>
              <div className="summary-note">Across 2 rooms</div>
            </article>
            <article className="summary-card">
              <div className="summary-heading"><span>Power right now</span><span className="summary-icon summary-icon-yellow"><Icon name="bolt" size={18} /></span></div>
              <div className="summary-value">{totalPower}<span> W</span></div>
              <div className="summary-note">About the same as yesterday</div>
            </article>
            <article className="summary-card weather-card">
              <div className="summary-heading"><span>Outside</span><span className="summary-icon summary-icon-yellow"><Icon name="sun" size={18} /></span></div>
              <div className="summary-value">21°<span> C</span></div>
              <div className="summary-note">Partly sunny · Feels like 23°</div>
            </article>
          </section>

          <section className="devices-section">
            <div className="section-heading">
              <div>
                <div className="section-title-row"><h2>Your devices</h2><span className="section-count">{devices.length}</span></div>
                <p>Little things making home feel like home.</p>
              </div>
              <label className="filter-wrap">
                <span className="sr-only">Filter devices</span>
                <select value={filter} onChange={(event) => setFilter(event.target.value)}>
                  <option>All devices</option>
                  <option>Climate</option>
                  <option>Lighting</option>
                  <option>Safety</option>
                </select>
                <Icon name="chevron" size={15} />
              </label>
            </div>

            <div className="device-grid">
              {visibleDevices.map((device) => (
                <article className={`device-card ${!device.online ? "device-offline" : ""}`} key={device.id}>
                  <div className="device-card-top">
                    <DeviceIcon icon={device.icon} />
                    <span className={`device-status ${device.online ? "status-online" : "status-offline"}`}>
                      <i />{device.online ? "Online" : "Offline"}
                    </span>
                  </div>
                  <div className="device-info">
                    <span className="room-label">{device.room}</span>
                    <h3>{device.name}</h3>
                    <p>{device.detail}</p>
                  </div>
                  <div className="device-card-divider" />
                  <div className="device-controls">
                    <div className="device-reading">
                      <strong>{device.value}</strong>
                      <span>{device.metric}</span>
                    </div>
                    <Toggle
                      checked={device.active}
                      onChange={() => toggleDevice(device.id)}
                      label={`${device.active ? "Turn off" : "Turn on"} ${device.name}`}
                      disabled={!device.online}
                    />
                  </div>
                </article>
              ))}
              <button type="button" className="add-card" onClick={() => setActiveNav("Devices")}>
                <span className="add-card-icon"><Icon name="plus" size={20} /></span>
                <strong>Make room for more</strong>
                <span>Connect another smart device</span>
                <span className="add-card-link">Explore devices <Icon name="arrow" size={14} /></span>
              </button>
            </div>
          </section>

          <section className="bottom-grid">
            <article className="routine-card">
              <div className="routine-icon"><Icon name="sun" size={20} /></div>
              <div className="routine-copy">
                <div className="routine-eyebrow">UP NEXT · 7:00 PM</div>
                <h3>Wind down for the evening</h3>
                <p>Your lamp will dim and the purifier will switch to quiet mode.</p>
              </div>
              <button type="button" className="routine-arrow" aria-label="View evening routine"><Icon name="arrow" size={18} /></button>
            </article>
            <article className="tip-card">
              <div className="tip-sparkle">✳</div>
              <div><span className="tip-eyebrow">A LITTLE TIP</span><p>Keep your air purifier away from walls for better airflow.</p></div>
            </article>
          </section>
          <footer className="page-footer"><span>Made for a home that feels a little more you.</span><span><i /> All devices synced just now</span></footer>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
