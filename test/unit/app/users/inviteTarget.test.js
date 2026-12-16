jest.mock("./../../../../src/infrastructure/config", () =>
  require("./../../../utils/jestMocks").mockConfig(),
);
jest.mock("./../../../../src/infrastructure/logger", () =>
  require("./../../../utils/jestMocks").mockLogger(),
);
jest.mock("./../../../../src/infrastructure/organisations", () => ({
  getOrganisationAndServiceForUser: jest.fn(),
  getOrganisationAndServiceForInvitation: jest.fn(),
}));
jest.mock("./../../../../src/infrastructure/account", () => ({
  getByEmail: jest.fn(),
  getInvitationByEmail: jest.fn(),
}));

const { mockRequest, mockResponse } = require("./../../../utils/jestMocks");
const {
  getOrganisationAndServiceForUser,
  getOrganisationAndServiceForInvitation,
} = require("./../../../../src/infrastructure/organisations");
const Account = require("./../../../../src/infrastructure/account");
const { post } = require("./../../../../src/app/users/newUserDetails");
const {
  isInviteTargetOrOrganisationMember,
} = require("./../../../../src/infrastructure/utils");

describe("the invite target recorded when entering a new user's details", () => {
  let req;
  let res;

  beforeEach(() => {
    req = mockRequest();
    req.params = { orgId: "org-a" };
    req.session = {};
    req.userOrganisations = [];
    req.body = {
      firstName: "John",
      lastName: "Doe",
      email: "johndoe@someschool.com",
    };
    res = mockResponse();
    res.sessionRedirect = jest.fn();

    Account.getByEmail.mockReset().mockResolvedValue(null);
    Account.getInvitationByEmail.mockReset().mockResolvedValue(null);
    getOrganisationAndServiceForUser.mockReset().mockResolvedValue([]);
    getOrganisationAndServiceForInvitation.mockReset().mockResolvedValue([]);
  });

  it("records an existing user found by email", async () => {
    Account.getByEmail.mockResolvedValue({ claims: { sub: "user-1" } });

    await post(req, res);

    expect(req.session.user.inviteTarget).toEqual({
      uid: "user-1",
      orgId: "org-a",
    });
  });

  it("records an existing invitation found by email", async () => {
    Account.getInvitationByEmail.mockResolvedValue({ id: "invitation-1" });

    await post(req, res);

    expect(req.session.user.inviteTarget).toEqual({
      uid: "inv-invitation-1",
      orgId: "org-a",
    });
  });

  it("lets the invite routes through for the looked-up user only", async () => {
    Account.getByEmail.mockResolvedValue({ claims: { sub: "user-1" } });
    await post(req, res);
    const guard = async (uid) => {
      const guardRes = mockResponse();
      guardRes.mockResetAll();
      const next = jest.fn();
      await isInviteTargetOrOrganisationMember(
        { params: { orgId: "org-a", uid }, session: req.session },
        guardRes,
        next,
      );
      return { next, status: guardRes.status };
    };

    const lookedUp = await guard("user-1");
    expect(lookedUp.next).toHaveBeenCalledWith();
    expect(lookedUp.status).not.toHaveBeenCalled();

    const other = await guard("user-2");
    expect(other.next).not.toHaveBeenCalled();
    expect(other.status).toHaveBeenCalledWith(401);
  });

  it("clears an earlier target when the email belongs to nobody", async () => {
    req.session.user = {
      uid: "user-1",
      inviteTarget: { uid: "user-1", orgId: "org-a" },
    };

    await post(req, res);

    expect(req.session.user.inviteTarget).toBeUndefined();
    expect(req.session.user.uid).toBeUndefined();
  });
});
