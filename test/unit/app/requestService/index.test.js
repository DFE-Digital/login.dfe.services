jest.mock("./../../../../src/infrastructure/config", () =>
  require("./../../../utils/jestMocks").mockConfig(),
);
jest.mock("./../../../../src/infrastructure/logger", () =>
  require("./../../../utils/jestMocks").mockLogger(),
);
jest.mock("login.dfe.dao", () => ({
  directories: {},
  organisation: {},
  invitation: {},
  services: {},
}));
jest.mock("login.dfe.policy-engine");
jest.mock("login.dfe.jobs-client");

const requestService = require("./../../../../src/app/requestService");
const {
  isApprover,
  isTargetUserInOrganisation,
} = require("./../../../../src/infrastructure/utils");
const {
  isServiceRequestForTarget,
} = require("./../../../../src/app/requestService/utils");

const router = requestService((req, res, next) => next());

const reviewRoutes = router.stack
  .filter((x) => x.route && x.route.stack.some((s) => s.handle === isApprover))
  .map((x) => ({
    name: `${Object.keys(x.route.methods)[0]} ${x.route.path}`,
    path: x.route.path,
    handlers: x.route.stack.map((s) => s.handle),
  }));

describe("request service review routes", () => {
  it("covers approve and reject for services and sub-services", () => {
    expect(reviewRoutes).toHaveLength(8);
  });

  it.each(reviewRoutes)(
    "$name checks the target user and request after isApprover",
    ({ handlers }) => {
      const approverIndex = handlers.indexOf(isApprover);

      expect(handlers[approverIndex + 1]).toBe(isTargetUserInOrganisation);
      expect(handlers[approverIndex + 2]).toBe(isServiceRequestForTarget);
    },
  );
});
