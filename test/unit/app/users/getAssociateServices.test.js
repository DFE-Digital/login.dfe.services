jest.mock("./../../../../src/infrastructure/config", () =>
  require("./../../../utils/jestMocks").mockConfig(),
);
jest.mock("./../../../../src/infrastructure/applications", () => {
  return {
    getAllServices: jest.fn(),
  };
});
jest.mock("./../../../../src/app/users/utils");
jest.mock("login.dfe.policy-engine");
jest.mock("login.dfe.api-client/organisations", () => ({
  getOrganisationRaw: jest.fn(),
}));
const {
  checkCacheForAllServices,
} = require("../../../../src/infrastructure/helpers/allServicesAppCache");
jest.mock("../../../../src/infrastructure/helpers/allServicesAppCache", () => {
  return {
    checkCacheForAllServices: jest.fn(),
  };
});

const {
  mockRequest,
  mockResponse,
  mockLogger,
  mockAdapterConfig,
} = require("./../../../utils/jestMocks");
const {
  getAllServicesForUserInOrg,
} = require("./../../../../src/app/users/utils");
jest.mock("./../../../../src/infrastructure/logger", () => mockLogger());
const logger = require("./../../../../src/infrastructure/logger");
jest.mock("./../../../../src/infrastructure/config", () => {
  return mockAdapterConfig();
});
jest.mock("login.dfe.dao", () => {
  return {
    organisation: {
      getOrganisationsForUserIncludingServices: async () => {
        return [
          {
            organisation: {
              id: "1148F925-D0FB-4A3D-A0C8-D0EC96F1AE69",
              name: "0-2-5 NURSERY test",
              urn: "517665",
              status: {
                id: 1,
                name: "Open",
              },
              legacyUserId: "147",
              legacyUserName: "h73ndef",
              category: {
                id: "004",
                name: "Early Year Setting",
              },
              companyRegistrationNumber: null,
            },
            role: {
              id: 10000,
              name: "Approver",
            },
            approvers: [
              {
                user_id: "11D62132-6570-4E63-9DCB-137CC35E7543",
                organisation_id: "1148F925-D0FB-4A3D-A0C8-D0EC96F1AE69",
                role_id: 10000,
                status: 0,
                reason: null,
                numeric_identifier: null,
                text_identifier: null,
                createdAt: "2018-10-11T15:19:59.409Z",
                updatedAt: "2018-10-11T15:19:59.409Z",
              },
              {
                user_id: "E15CCDE2-FFDC-4593-8475-3759C0F86FFD",
                organisation_id: "1148F925-D0FB-4A3D-A0C8-D0EC96F1AE69",
                role_id: 10000,
                status: 0,
                reason: null,
                numeric_identifier: "147",
                text_identifier: "h73ndef",
                createdAt: "2019-12-05T10:48:16.512Z",
                updatedAt: "2019-12-05T10:48:16.512Z",
              },
              {
                user_id: "C844FCBD-ECCF-485D-B6E1-72A1E7D924E1",
                organisation_id: "1148F925-D0FB-4A3D-A0C8-D0EC96F1AE69",
                role_id: 10000,
                status: 1,
                reason: "05b14b8c-0716-4eeb-b913-894196f13d78",
                numeric_identifier: "131",
                text_identifier: "hkhedd4",
                createdAt: "2019-11-28T11:08:47.900Z",
                updatedAt: "2019-12-02T09:03:31.942Z",
              },
              {
                user_id: "20A11600-DEDD-4929-AE21-858868C85D26",
                organisation_id: "1148F925-D0FB-4A3D-A0C8-D0EC96F1AE69",
                role_id: 10000,
                status: 1,
                reason: null,
                numeric_identifier: "29",
                text_identifier: "r6ffe4f",
                createdAt: "2018-10-11T15:35:57.334Z",
                updatedAt: "2019-04-25T08:32:32.008Z",
              },
              {
                user_id: "2F0E3A37-1BD8-450A-9001-860079E2778F",
                organisation_id: "1148F925-D0FB-4A3D-A0C8-D0EC96F1AE69",
                role_id: 10000,
                status: 1,
                reason: "db2afee7-2ea2-4a09-822a-89b2ea893ac6",
                numeric_identifier: "136",
                text_identifier: "hkkf4ff",
                createdAt: "2019-12-02T11:56:01.832Z",
                updatedAt: "2019-12-02T11:56:01.832Z",
              },
              {
                user_id: "4BFE4D49-7DE8-489C-9321-BDDA0D2C4D1C",
                organisation_id: "1148F925-D0FB-4A3D-A0C8-D0EC96F1AE69",
                role_id: 10000,
                status: 0,
                reason: "2a44817f-eb15-4fdb-a363-876427f7b4a8",
                numeric_identifier: "262",
                text_identifier: "r2r4fe4",
                createdAt: "2020-02-07T15:39:08.697Z",
                updatedAt: "2020-02-13T15:45:09.002Z",
              },
              {
                user_id: "C7AE5F34-33EE-4148-A160-E09F029AC5BB",
                organisation_id: "1148F925-D0FB-4A3D-A0C8-D0EC96F1AE69",
                role_id: 10000,
                status: 0,
                reason: null,
                numeric_identifier: "148",
                text_identifier: "h774nde",
                createdAt: "2019-12-10T09:57:33.025Z",
                updatedAt: "2019-12-10T09:57:33.025Z",
              },
              {
                user_id: "26F2F3C3-B367-4027-995B-F5EFAF21985A",
                organisation_id: "1148F925-D0FB-4A3D-A0C8-D0EC96F1AE69",
                role_id: 10000,
                status: 1,
                reason: "",
                numeric_identifier: null,
                text_identifier: null,
                createdAt: "2018-11-28T13:49:19.983Z",
                updatedAt: "2018-11-28T13:49:19.983Z",
              },
            ],
            services: [
              {
                id: "C09AB9EF-F0CD-4C3A-8284-6BBED2F3FBC3",
                externalIdentifiers: [],
                requestDate: "2020-02-18T11:26:17.707Z",
                status: 1,
              },
            ],
            numericIdentifier: "147",
            textIdentifier: "h73ndef",
          },
        ];
      },
    },
  };
});
const PolicyEngine = require("login.dfe.policy-engine");
const { actions } = require("../../../../src/app/constants/actions");

const policyEngine = {
  getPolicyApplicationResultsForUser: jest.fn(),
  validate: jest.fn(),
};

describe("when displaying the associate service view", () => {
  let req;
  let res;

  let getAssociateServices;

  beforeEach(() => {
    req = mockRequest();
    req.params = {
      uid: "user1",
      orgId: "org1",
      sid: "service1",
    };
    req.session = {
      user: {
        email: "test@test.com",
        firstName: "test",
        lastName: "name",
      },
    };
    req.user = {
      sub: "user1",
      email: "user.one@unit.test",
      organisations: [
        {
          organisation: {
            id: "organisationId",
            name: "organisationName",
          },
          role: {
            id: 0,
            name: "category name",
          },
        },
      ],
    };
    req.userOrganisations = [
      {
        organisation: {
          id: "organisationId",
          name: "organisationName",
        },
        role: {
          id: 0,
          name: "category name",
        },
      },
    ];
    res = mockResponse();

    checkCacheForAllServices.mockReset();
    checkCacheForAllServices.mockReturnValue({
      services: [
        {
          id: "service1",
          isExternalService: true,
          isHiddenForApprover: false,
          isMigrated: true,
          name: "Service One",
        },
        {
          id: "service2",
          isExternalService: true,
          isHiddenForApprover: false,
          isMigrated: true,
          name: "Service two",
        },
      ],
    });

    getAllServicesForUserInOrg.mockReset();
    getAllServicesForUserInOrg.mockReturnValue([
      {
        id: "service2",
        dateActivated: "10/10/2018",
        name: "service name",
        status: "active",
        isExternalService: true,
      },
    ]);

    policyEngine.getPolicyApplicationResultsForUser
      .mockReset()
      .mockReturnValue([
        {
          id: "service1",
          policiesAppliedForUser: [],
          rolesAvailableToUser: [],
          serviceAvailableToUser: true,
        },
      ]);
    PolicyEngine.mockReset().mockImplementation(() => policyEngine);

    const {
      getOrganisationRaw,
    } = require("login.dfe.api-client/organisations");
    getOrganisationRaw
      .mockReset()
      .mockResolvedValue({ category: { id: "001" } });

    getAssociateServices =
      require("./../../../../src/app/users/associateServices").get;
  });

  it("should return the associate services view", async () => {
    await getAssociateServices(req, res);

    expect(res.render.mock.calls.length).toBe(1);
    expect(res.render.mock.calls[0][0]).toBe("users/views/associateServices");
  });

  it("should include the correct data", async () => {
    await getAssociateServices(req, res);

    expect(res.render.mock.calls[0][1]).toMatchObject({
      csrfToken: "token",
      organisationDetails: req.organisationDetails,
    });
  });

  it("should redirect if there is no user in the session", async () => {
    req.session.user = undefined;
    await getAssociateServices(req, res);

    expect(res.redirect.mock.calls).toHaveLength(1);
    expect(res.redirect.mock.calls[0][0]).toBe("/approvals/users");
  });

  it("should render the associate services view with services from cache", async () => {
    // beforeEach checkCacheForAllServices mock provides service1 and service2;
    // service2 is already assigned to the user via getAllServicesForUserInOrg,
    // so only service1 appears as available to select.
    await getAssociateServices(req, res);
    expect(res.render.mock.calls[0][1]).toMatchObject({
      csrfToken: "token",
      name: "test name",
      user: { email: "test@test.com", firstName: "test", lastName: "name" },
      validationMessages: {},
      backLink: "/approvals/users/user1",
      currentPage: "users",
      organisationDetails: undefined,
      services: [
        {
          id: "service1",
          isExternalService: true,
          isMigrated: true,
          name: "Service One",
        },
      ],
      selectedServices: [],
      isInvite: undefined,
    });
  });

  it("should display service if isHiddenForApprover is false", async () => {
    checkCacheForAllServices.mockReturnValue({
      services: [
        {
          id: "service1",
          isExternalService: true,
          isHiddenForApprover: false,
          isMigrated: true,
          name: "Service One",
        },
      ],
    });
    getAllServicesForUserInOrg.mockReturnValue([]);
    policyEngine.getPolicyApplicationResultsForUser.mockReturnValue([
      {
        id: "service1",
        policiesAppliedForUser: [],
        rolesAvailableToUser: [],
        serviceAvailableToUser: true,
      },
    ]);
    await getAssociateServices(req, res);
    expect(res.render.mock.calls[0][1]).toMatchObject({
      csrfToken: "token",
      name: "test name",
      user: { email: "test@test.com", firstName: "test", lastName: "name" },
      validationMessages: {},
      backLink: "/approvals/users/user1",
      currentPage: "users",
      organisationDetails: undefined,
      services: [
        {
          id: "service1",
          isExternalService: true,
          isMigrated: true,
          name: "Service One",
        },
      ],
      selectedServices: [],
      isInvite: undefined,
    });
  });

  it("should exclude service if isHiddenForApprover is true", async () => {
    checkCacheForAllServices.mockReturnValue({
      services: [
        {
          id: "service1",
          isExternalService: true,
          isHiddenForApprover: true,
          isMigrated: true,
          name: "Hidden Service",
        },
        {
          id: "service2",
          isExternalService: true,
          isHiddenForApprover: false,
          isMigrated: true,
          name: "Visible Service",
        },
      ],
    });
    getAllServicesForUserInOrg.mockReturnValue([]);
    policyEngine.getPolicyApplicationResultsForUser.mockImplementation(
      (userId, organisationId, serviceIds) =>
        serviceIds.map((id) => ({
          id,
          policiesAppliedForUser: [],
          rolesAvailableToUser: [],
          serviceAvailableToUser: true,
        })),
    );
    await getAssociateServices(req, res);
    const services = res.render.mock.calls[0][1].services;
    expect(services.map((s) => s.id)).not.toContain("service1");
    expect(services.map((s) => s.id)).toContain("service2");
  });

  it("should only include ukRlp and checkrecordteacher services for category 054 organisations", async () => {
    const {
      getOrganisationRaw,
    } = require("login.dfe.api-client/organisations");
    getOrganisationRaw.mockResolvedValue({ category: { id: "054" } });
    checkCacheForAllServices.mockReturnValue({
      services: [
        {
          id: "ukrlp-service",
          isExternalService: true,
          isHiddenForApprover: false,
          isMigrated: true,
          name: "UK RLP Service",
          relyingParty: { client_id: "ukRlp" },
        },
        {
          id: "check-record-service",
          isExternalService: true,
          isHiddenForApprover: false,
          isMigrated: true,
          name: "Check a Teacher Record Service",
          relyingParty: { client_id: "checkrecordteacher" },
        },
        {
          id: "other-service",
          isExternalService: true,
          isHiddenForApprover: false,
          isMigrated: true,
          name: "Other Service",
          relyingParty: { client_id: "other" },
        },
      ],
    });
    getAllServicesForUserInOrg.mockReturnValue([]);
    policyEngine.getPolicyApplicationResultsForUser.mockReturnValue([
      {
        id: "check-record-service",
        policiesAppliedForUser: [],
        rolesAvailableToUser: [],
        serviceAvailableToUser: true,
      },
      {
        id: "other-service",
        policiesAppliedForUser: [],
        rolesAvailableToUser: [],
        serviceAvailableToUser: true,
      },
    ]);

    await getAssociateServices(req, res);

    const services = res.render.mock.calls[0][1].services;
    expect(services.map((s) => s.id)).toEqual([
      "ukrlp-service",
      "check-record-service",
    ]);
  });

  it.each([
    [
      "a denied policy result",
      [
        {
          id: "check-record-service",
          serviceAvailableToUser: false,
        },
      ],
    ],
    ["a missing policy result", []],
  ])(
    "should exclude checkrecordteacher for category 054 when policy returns %s",
    async (_description, policyResults) => {
      const {
        getOrganisationRaw,
      } = require("login.dfe.api-client/organisations");
      getOrganisationRaw.mockResolvedValue({ category: { id: "054" } });
      checkCacheForAllServices.mockReturnValue({
        services: [
          {
            id: "ukrlp-service",
            isExternalService: true,
            isHiddenForApprover: false,
            relyingParty: { client_id: "ukRlp" },
          },
          {
            id: "check-record-service",
            isExternalService: true,
            isHiddenForApprover: false,
            relyingParty: { client_id: "checkrecordteacher" },
          },
        ],
      });
      getAllServicesForUserInOrg.mockReturnValue([]);
      policyEngine.getPolicyApplicationResultsForUser.mockReturnValue(
        policyResults,
      );

      await getAssociateServices(req, res);

      const services = res.render.mock.calls[0][1].services;
      expect(services.map((service) => service.id)).toEqual(["ukrlp-service"]);
    },
  );

  it("then it should include the services", async () => {
    await getAssociateServices(req, res);
    expect(res.render.mock.calls[0][1]).toMatchObject({
      csrfToken: "token",
      name: "test name",
      user: { email: "test@test.com", firstName: "test", lastName: "name" },
      validationMessages: {},
      backLink: "/approvals/users/user1",
      currentPage: "users",
      organisationDetails: undefined,
      services: [
        {
          id: "service1",
          isExternalService: true,
          isMigrated: true,
          name: "Service One",
        },
      ],
      selectedServices: [],
      isInvite: undefined,
    });
  });

  it("then it should exclude services that are not available based on policies", async () => {
    checkCacheForAllServices.mockReturnValue({
      services: [
        {
          id: "service1",
          name: "Service One",
          isExternalService: true,
          isHiddenForApprover: false,
          isMigrated: true,
        },
        {
          id: "service2",
          name: "Service two",
          isExternalService: true,
          isHiddenForApprover: false,
          isMigrated: true,
        },
      ],
    });
    getAllServicesForUserInOrg.mockReturnValue([]);
    policyEngine.getPolicyApplicationResultsForUser.mockImplementation(
      (userId, organisationId, serviceIds) =>
        serviceIds.map((id) => ({
          id,
          policiesAppliedForUser: [],
          rolesAvailableToUser: [],
          serviceAvailableToUser: id === "service2",
        })),
    );

    await getAssociateServices(req, res);

    expect(
      policyEngine.getPolicyApplicationResultsForUser,
    ).toHaveBeenCalledTimes(1);
    expect(
      policyEngine.getPolicyApplicationResultsForUser,
    ).toHaveBeenCalledWith(undefined, "org1", ["service1", "service2"], req.id);
    expect(res.render.mock.calls[0][1]).toMatchObject({
      csrfToken: "token",
      name: "test name",
      user: { email: "test@test.com", firstName: "test", lastName: "name" },
      validationMessages: {},
      backLink: "/approvals/users/user1",
      currentPage: "users",
      organisationDetails: undefined,
      services: [
        {
          id: "service2",
          isExternalService: true,
          isMigrated: true,
          name: "Service two",
        },
      ],
      selectedServices: [],
      isInvite: undefined,
    });
  });

  it("should pass isReviewServiceReqAmend as true to the view if the request query action is REVIEW_SERVICE_REQ_ROLE", async () => {
    req.query.action = actions.REVIEW_SERVICE_REQ_ROLE;

    await getAssociateServices(req, res);

    expect(res.render).toHaveBeenCalledTimes(1);
    expect(res.render.mock.calls[0][1]).toHaveProperty(
      "isReviewServiceReqAmend",
      true,
    );
  });

  it("should pass isReviewServiceReqAmend as true to the view if the request query action is REVIEW_SERVICE_REQ_SERVICE", async () => {
    req.query.action = actions.REVIEW_SERVICE_REQ_SERVICE;

    await getAssociateServices(req, res);

    expect(res.render).toHaveBeenCalledTimes(1);
    expect(res.render.mock.calls[0][1]).toHaveProperty(
      "isReviewServiceReqAmend",
      true,
    );
  });

  it("should pass isReviewServiceReqAmend as false to the view if the request query action is not either REVIEW_SERVICE_REQ_ROLE or REVIEW_SERVICE_REQ_SERVICE", async () => {
    req.query.action = "testing";

    await getAssociateServices(req, res);

    expect(res.render).toHaveBeenCalledTimes(1);
    expect(res.render.mock.calls[0][1]).toHaveProperty(
      "isReviewServiceReqAmend",
      false,
    );
  });

  it("should pass isReviewServiceReqAmend as false to the view if the request query action is not set", async () => {
    req.query = {};

    await getAssociateServices(req, res);

    expect(res.render).toHaveBeenCalledTimes(1);
    expect(res.render.mock.calls[0][1]).toHaveProperty(
      "isReviewServiceReqAmend",
      false,
    );
  });

  describe("when session conflict is detected via uid match in GET associateServices", () => {
    it("then it should redirect to /approvals/users and log a warning when session uid matches approver but route uid differs", async () => {
      req.session.user.uid = "user1";
      req.params.uid = "other-user";

      await getAssociateServices(req, res);

      expect(res.redirect).toHaveBeenCalledWith("/approvals/users");
      expect(res.flash).toHaveBeenCalledWith(
        "info",
        "Your session was interrupted by activity in another tab. Please start the invite again.",
      );
      expect(logger.warn).toHaveBeenCalledWith(
        expect.stringContaining(
          "Session conflict detected on GET associate-services",
        ),
      );
    });

    it("then it should redirect to /approvals/users and log a warning when session uid matches approver and route has no uid (new-user invite route)", async () => {
      req.session.user.uid = "user1";
      req.params.uid = undefined;

      await getAssociateServices(req, res);

      expect(res.redirect).toHaveBeenCalledWith("/approvals/users");
      expect(res.flash).toHaveBeenCalledWith(
        "info",
        "Your session was interrupted by activity in another tab. Please start the invite again.",
      );
      expect(logger.warn).toHaveBeenCalledWith(
        expect.stringContaining(
          "Session conflict detected on GET associate-services",
        ),
      );
    });

    it("then it should not trigger the guard when session uid matches approver and route uid also matches (legitimate self-service flow)", async () => {
      req.session.user.uid = "user1";
      req.params.uid = "user1";

      await getAssociateServices(req, res);

      expect(logger.warn).not.toHaveBeenCalledWith(
        expect.stringContaining(
          "Session conflict detected on GET associate-services",
        ),
      );
    });

    it("then it should not trigger the guard when session uid does not match the approver", async () => {
      req.session.user.uid = "different-user";
      req.params.uid = "user1";

      await getAssociateServices(req, res);

      expect(logger.warn).not.toHaveBeenCalledWith(
        expect.stringContaining(
          "Session conflict detected on GET associate-services",
        ),
      );
    });
  });

  describe("when session uid mismatches route uid in GET associateServices", () => {
    it("then it should redirect to /approvals/users and log a warning when session uid differs from route uid (Tab 2 viewed a different user)", async () => {
      req.session.user.uid = "invitee-from-tab2";
      req.params.uid = "original-invitee";

      await getAssociateServices(req, res);

      expect(res.redirect).toHaveBeenCalledWith("/approvals/users");
      expect(res.flash).toHaveBeenCalledWith(
        "info",
        "Your session was interrupted by activity in another tab. Please start the invite again.",
      );
      expect(logger.warn).toHaveBeenCalledWith(
        expect.stringContaining(
          "Session uid mismatch on GET associate-services",
        ),
      );
    });

    it("then it should not trigger the mismatch guard when session uid matches route uid", async () => {
      req.session.user.uid = "original-invitee";
      req.params.uid = "original-invitee";

      await getAssociateServices(req, res);

      expect(logger.warn).not.toHaveBeenCalledWith(
        expect.stringContaining(
          "Session uid mismatch on GET associate-services",
        ),
      );
    });

    it("then it should not trigger the mismatch guard when route has no uid (new-user invite route)", async () => {
      req.session.user.uid = "some-uid";
      req.params.uid = undefined;

      await getAssociateServices(req, res);

      expect(logger.warn).not.toHaveBeenCalledWith(
        expect.stringContaining(
          "Session uid mismatch on GET associate-services",
        ),
      );
    });

    it("then it should not trigger the mismatch guard when session has no uid", async () => {
      req.session.user.uid = undefined;
      req.params.uid = "original-invitee";

      await getAssociateServices(req, res);

      expect(logger.warn).not.toHaveBeenCalledWith(
        expect.stringContaining(
          "Session uid mismatch on GET associate-services",
        ),
      );
    });
  });
});
