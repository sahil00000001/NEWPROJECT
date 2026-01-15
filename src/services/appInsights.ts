import { ApplicationInsights } from '@microsoft/applicationinsights-web';
import { ReactPlugin } from '@microsoft/applicationinsights-react-js';

const reactPlugin = new ReactPlugin();

const appInsights = new ApplicationInsights({
  config: {
    connectionString: import.meta.env.VITE_APPLICATIONINSIGHTS_CONNECTION_STRING,
    enableAutoRouteTracking: true,
    extensions: [reactPlugin],
    extensionConfig: {
      [reactPlugin.identifier]: {}
    }
  }
});

if (import.meta.env.VITE_APPLICATIONINSIGHTS_CONNECTION_STRING) {
  appInsights.loadAppInsights();

  const roleName = import.meta.env.VITE_APPLICATIONINSIGHTS_ROLE_NAME;

  appInsights.addTelemetryInitializer((envelope) => {
    if (envelope.tags) {
      envelope.tags["ai.cloud.role"] = roleName;
      envelope.tags["ai.cloud.roleInstance"] = "Browser-Client";
    }
  });

  appInsights.trackPageView();
}

export { reactPlugin, appInsights };