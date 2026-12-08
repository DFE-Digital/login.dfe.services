describe("policy-engine API client configuration", () => {
  it("calls setupApi once when registerApiClient is enabled", () => {
    jest.isolateModules(() => {
      const setupApiMock = jest.fn();
      jest.doMock("login.dfe.api-client/api/setup", () => ({
        setupApi: setupApiMock,
      }));

      const PolicyEngine = require("login.dfe.policy-engine");
      const auth = {
        tenant: "00000000-0000-0000-0000-000000000001",
        authorityHostUrl: "https://login.microsoftonline.com",
        clientId: "00000000-0000-0000-0000-000000000002",
        clientSecret: "test-secret",
        resource: "https://api.example.test",
      };
      const config = {
        directories: {
          service: { url: "https://directories.example.test", auth },
        },
        organisations: {
          service: { url: "https://organisations.example.test", auth },
        },
        applications: {
          service: { url: "https://applications.example.test", auth },
        },
        access: {
          service: { url: "https://access.example.test", auth },
        },
      };

      new PolicyEngine(config, { registerApiClient: true });
      expect(setupApiMock).toHaveBeenCalledTimes(1);
      expect(setupApiMock).toHaveBeenCalledWith({
        auth: {
          tenant: auth.tenant,
          authorityHostUrl: auth.authorityHostUrl,
          clientId: auth.clientId,
          clientSecret: auth.clientSecret,
          resource: auth.resource,
        },
        api: {
          directories: { baseUri: config.directories.service.url },
          organisations: { baseUri: config.organisations.service.url },
          applications: { baseUri: config.applications.service.url },
          access: { baseUri: config.access.service.url },
        },
      });
    });
  });
});
