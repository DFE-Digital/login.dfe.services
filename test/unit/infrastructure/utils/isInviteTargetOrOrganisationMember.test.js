jest.mock("../../../../src/infrastructure/config", () =>
  require("../../../utils/jestMocks").mockConfig(),
);
jest.mock("../../../../src/infrastructure/organisations");

const { mockRequest, mockResponse } = require("../../../utils/jestMocks");
const {
  getOrganisationAndServiceForUser,
  getOrganisationAndServiceForInvitation,
} = require("../../../../src/infrastructure/organisations");
const {
  isInviteTargetOrOrganisationMember,
} = require("../../../../src/infrastructure/utils");

const membershipOf = (...orgIds) =>
  orgIds.map((id) => ({ organisation: { id }, role: { id: 0 }, services: [] }));

describe("isInviteTargetOrOrganisationMember", () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    req = mockRequest({ params: { orgId: "org-a", uid: "user-1" } });
    req.session = { user: { isInvite: true } };
    res = mockResponse();
    res.mockResetAll();
    next = jest.fn();
    getOrganisationAndServiceForUser.mockReset().mockResolvedValue([]);
    getOrganisationAndServiceForInvitation.mockReset().mockResolvedValue([]);
  });

  const expectAllowed = () => {
    expect(next).toHaveBeenCalledWith();
    expect(res.render).not.toHaveBeenCalled();
  };

  const expectRefused = () => {
    expect(next).not.toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.render).toHaveBeenCalledWith("errors/views/notAuthorised");
  };

  it("allows the user looked up for this organisation, before they are a member", async () => {
    req.session.user.inviteTarget = { uid: "user-1", orgId: "org-a" };

    await isInviteTargetOrOrganisationMember(req, res, next);

    expectAllowed();
  });

  it("compares the ids case-insensitively", async () => {
    req.params = { orgId: "ORG-A", uid: "USER-1" };
    req.session.user.inviteTarget = { uid: "user-1", orgId: "org-a" };

    await isInviteTargetOrOrganisationMember(req, res, next);

    expectAllowed();
  });

  it("allows the target of a saved invite that is about to be restored", async () => {
    req.session = {
      user: { uid: "someone-else" },
      savedInvite: {
        isInvite: true,
        inviteTarget: { uid: "user-1", orgId: "org-a" },
      },
    };

    await isInviteTargetOrOrganisationMember(req, res, next);

    expectAllowed();
  });

  it("allows a member of the organisation who was not looked up", async () => {
    getOrganisationAndServiceForUser.mockResolvedValue(membershipOf("org-a"));

    await isInviteTargetOrOrganisationMember(req, res, next);

    expectAllowed();
  });

  it("refuses a non-member when a different user was looked up", async () => {
    req.session.user.inviteTarget = { uid: "user-2", orgId: "org-a" };

    await isInviteTargetOrOrganisationMember(req, res, next);

    expectRefused();
  });

  it("refuses a non-member who was looked up for a different organisation", async () => {
    req.session.user.inviteTarget = { uid: "user-1", orgId: "org-b" };

    await isInviteTargetOrOrganisationMember(req, res, next);

    expectRefused();
  });

  it("does not trust the session uid on its own", async () => {
    req.session.user.uid = "user-1";

    await isInviteTargetOrOrganisationMember(req, res, next);

    expectRefused();
  });

  it("refuses an invitation that is not a member and was not looked up", async () => {
    req.params.uid = "inv-invitation-1";

    await isInviteTargetOrOrganisationMember(req, res, next);

    expect(getOrganisationAndServiceForInvitation).toHaveBeenCalledWith(
      "invitation-1",
    );
    expectRefused();
  });

  it("redirects to the users list when the journey session has gone", async () => {
    req.session = {};

    await isInviteTargetOrOrganisationMember(req, res, next);

    expect(res.redirect).toHaveBeenCalledWith("/approvals/users");
    expect(next).not.toHaveBeenCalled();
  });
});
