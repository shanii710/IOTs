# Nestwell — IoT browser tools

A responsive smart-home demo and a set of IoT tools that run directly in the browser:

- **MQTT message tester:** publish sample messages, inspect subscriptions, validate topics and JSON, and try `+` / `#` filters.
- **Sensor simulator:** adjust temperature, humidity, and pressure readings or generate sample readings automatically.
- **IoT data dashboard:** view sensor trends and the messages shared with the MQTT sandbox.

The MQTT playground is a local simulation; it does not connect to a real broker or device. Sensor data is generated in the browser and is not saved or sent anywhere. No account, hardware, or installation is required to try the demos.

## Run locally

```sh
npm install
npm run dev
```

Create a production build with `npm run build`.

Built with React, Vite, and Tailwind CSS.
