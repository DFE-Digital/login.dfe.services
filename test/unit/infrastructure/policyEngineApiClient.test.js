const { createRequire } = require("module");

describe("policy-engine API client configuration", () => {
  it("configures the separate engine client once and supports multiple route engines", () => {
    jest.isolateModules(() => {
      const engineRequire = createRequire(
        require.resolve("login.dfe.policy-engine"),
      );
      expect(engineRequire.resolve("login.dfe.api-client/api")).not.toBe(
        require.resolve("login.dfe.api-client/api"),
      );

      const appApi = require("login.dfe.api-client/api");
      const engineApi = require(
        engineRequire.resolve("login.dfe.api-client/api"),
      );
      const auth = {
        tenant: "00000000-0000-0000-0000-000000000001",
        authorityHostUrl: "https://login.microsoftonline.com",
        clientId: "00000000-0000-0000-0000-000000000002",
        clientSecret: "test-secret",
        resource: "https://api.example.test",
      };
      const names = [
        "directories",
        "organisations",
        "applications",
        "access",
        "search",
      ];
      const config = Object.fromEntries(
        names.map((name) => [
          name,
          { service: { url: `https://${name}.example.test`, auth } },
        ]),
      );

      expect(() => engineApi.getApiClient("access")).toThrow(
        "No active configuration",
      );
      expect(() => appApi.getApiClient("access")).toThrow(
        "No active configuration",
      );
      jest.doMock("../../../src/infrastructure/config", () => config);
      jest.doMock("../../../src/infrastructure/logger", () => ({}));
      jest.doMock("../../../src/app/users/utils", () => ({}));
      jest.doMock("../../../src/infrastructure/organisations", () => ({}));
      jest.doMock(
        "../../../src/infrastructure/helpers/allServicesAppCache",
        () => ({}),
      );

      expect(() => {
        require("../../../src/app/users/editServices");
        require("../../../src/app/users/associateServices");
        require("../../../src/app/users/associateRoles");
      }).not.toThrow();
      expect(require("../../../src/app/users/associateServices")).toBe(
        require("../../../src/app/users/associateServices"),
      );
      expect(() => engineApi.getApiClient("access")).not.toThrow();
      expect(() => appApi.getApiClient("access")).toThrow(
        "No active configuration",
      );
      appApi.setupApi({
        auth,
        api: Object.fromEntries(
          names.map((name) => [name, { baseUri: config[name].service.url }]),
        ),
      });
      for (const name of [
        "directories",
        "organisations",
        "applications",
        "access",
      ]) {
        expect(() => appApi.getApiClient(name)).not.toThrow();
        expect(() => engineApi.getApiClient(name)).not.toThrow();
      }
      expect(() => appApi.getApiClient("search")).not.toThrow();
    });
  });
});
