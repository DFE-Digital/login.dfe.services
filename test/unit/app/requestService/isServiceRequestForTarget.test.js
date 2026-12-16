jest.mock("./../../../../src/infrastructure/config", () =>
  require("./../../../utils/jestMocks").mockConfig(),
);
jest.mock("login.dfe.dao", () => ({
  services: { getUserServiceRequest: jest.fn() },
}));

const { mockRequest, mockResponse } = require("./../../../utils/jestMocks");
const { services } = require("login.dfe.dao");
const {
  isServiceRequestForTarget,
} = require("./../../../../src/app/requestService/utils");

describe("isServiceRequestForTarget", () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    req = mockRequest();
    req.params = { orgId: "org-a", uid: "user-1" };
    req.query = {};
    res = mockResponse();
    res.mockResetAll();
    next = jest.fn();
    services.getUserServiceRequest.mockReset().mockResolvedValue({
      user_id: "USER-1",
      organisation_id: "ORG-A",
    });
  });

  const expectRefused = () => {
    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.render).toHaveBeenCalledWith("errors/views/notAuthorised");
  };

  it("continues without a lookup when there is no request id", async () => {
    await isServiceRequestForTarget(req, res, next);

    expect(services.getUserServiceRequest).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith();
  });

  it("allows a request id in the query for this user and organisation", async () => {
    req.query.reqId = "request-1";

    await isServiceRequestForTarget(req, res, next);

    expect(services.getUserServiceRequest).toHaveBeenCalledWith("request-1");
    expect(next).toHaveBeenCalledWith();
  });

  it("allows a request id in the path for this user and organisation", async () => {
    req.params.reqID = "request-2";

    await isServiceRequestForTarget(req, res, next);

    expect(services.getUserServiceRequest).toHaveBeenCalledWith("request-2");
    expect(next).toHaveBeenCalledWith();
  });

  it.each([
    ["another organisation", { user_id: "user-1", organisation_id: "org-b" }],
    ["another user", { user_id: "user-2", organisation_id: "org-a" }],
    ["nothing", null],
  ])("refuses a request id belonging to %s", async (_, record) => {
    req.query.reqId = "request-1";
    services.getUserServiceRequest.mockResolvedValue(record);

    await isServiceRequestForTarget(req, res, next);

    expectRefused();
  });

  it("refuses a repeated request id parameter", async () => {
    req.query.reqId = ["request-1", "request-2"];

    await isServiceRequestForTarget(req, res, next);

    expect(services.getUserServiceRequest).not.toHaveBeenCalled();
    expectRefused();
  });

  it("passes lookup errors to next", async () => {
    req.query.reqId = "request-1";
    const error = new Error("lookup failed");
    services.getUserServiceRequest.mockRejectedValue(error);

    await isServiceRequestForTarget(req, res, next);

    expect(next).toHaveBeenCalledWith(error);
    expect(res.render).not.toHaveBeenCalled();
  });
});
