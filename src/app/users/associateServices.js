const config = require("./../../infrastructure/config");
const logger = require("./../../infrastructure/logger");
const {
  getAllServicesForUserInOrg,
  isSelfManagement,
  isRequestService,
  isRemoveService,
  isRequestServiceInSession,
  isManageUserService,
  isEditService,
  isReviewServiceReqAmendService,
} = require("./utils");
const PolicyEngine = require("login.dfe.policy-engine");
const {
  getOrganisationAndServiceForUserV2,
} = require("./../../infrastructure/organisations");
const {
  checkCacheForAllServices,
} = require("../../infrastructure/helpers/allServicesAppCache");
const { actions } = require("../constants/actions");
const { getOrganisationRaw } = require("login.dfe.api-client/organisations");

// This module loads at startup; register the engine's separate API client only here.
const policyEngine = new PolicyEngine(config);

const restoreInviteSession = (req) => {
  if (!req.session.user?.isInvite && req.session.savedInvite?.isInvite) {
    const isInviteRoute =
      !req.params.uid ||
      req.params.uid.toLowerCase() !== req.user?.sub?.toLowerCase();
    if (isInviteRoute) {
      req.session.user = req.session.savedInvite;
      delete req.session.savedInvite;
    }
  }
};

const renderAssociateServicesPage = (req, res, model) => {
  const isSelfManage = isSelfManagement(req);
  res.render(
    `users/views/${isSelfManage ? "associateServicesRedesigned" : "associateServices"}`,
    { ...model, currentPage: isSelfManage ? "services" : "users" },
  );
};

const buildBackLink = (req) => {
  let backRedirect;

  const isRequestServiceUrl =
    isRequestService(req) || isRequestServiceInSession(req);
  const isManageUserServiceUrl = isManageUserService(req);

  const isReviewServiceReqAmendServiceUrl = isReviewServiceReqAmendService(req);
  const baseUrl = `https://${config.hostingEnvironment.host}:${config.hostingEnvironment.port}`;
  if (isManageUserServiceUrl) {
    backRedirect = `/approvals/${req.params.orgId}/users/${req.params.uid}/confirm-details`;
  } else if (isReviewServiceReqAmendServiceUrl) {
    const { serviceReqId, serviceId, selectedRoleIds } =
      req.session.reviewServiceRequest;
    const rolesIds = encodeURIComponent(selectedRoleIds);
    backRedirect = `${baseUrl}/access-requests/service-requests/${serviceReqId}/services/${serviceId}/roles/${rolesIds}`;
  } else if (
    isRequestServiceUrl &&
    req.session.user &&
    req.session.user.serviceId &&
    req.session.user.roleIds
  ) {
    const sid = req.session.user.serviceId;
    const roleIds = encodeURIComponent(
      JSON.stringify(req.session.user.roleIds),
    );
    backRedirect = `/request-service/${req.params.orgId}/users/${req.params.uid}/services/${sid}/roles/${roleIds}/approve`;
  } else if (req.session.user.isInvite) {
    req.params.uid
      ? (backRedirect = `/approvals/${req.params.orgId}/users/${req.params.uid}/organisation-permissions`)
      : (backRedirect = `/approvals/${req.params.orgId}/users/organisation-permissions`);
  } else if (isSelfManagement(req)) {
    // we need to check if user is approver at only one org to then send back to main services page
    if (req.userOrganisations.length === 1) {
      backRedirect = "/my-services";
    } else {
      backRedirect = `/approvals/select-organisation?action=${actions.ADD_SERVICE}`;
    }
  } else {
    backRedirect = `/approvals/users/${req.params.uid}`;
  }
  return backRedirect;
};

const getAllAvailableServices = async (req) => {
  const isEditServiceUrl = isEditService(req);
  const isRemoveUserServiceUrl = isRemoveService(req);

  const allServices = await checkCacheForAllServices(req.id);
  let externalServices = allServices.services.filter(
    (x) => x.isExternalService === true && !x.isHiddenForApprover,
  );
  if (req.params.uid) {
    const allUserServicesInOrg = await getAllServicesForUserInOrg(
      req.params.uid,
      req.params.orgId,
      req.id,
    );
    if (isEditServiceUrl || isRemoveUserServiceUrl) {
      externalServices = externalServices.filter((ex) =>
        allUserServicesInOrg.find((as) => as.id === ex.id),
      );
    } else {
      externalServices = externalServices.filter(
        (ex) => !allUserServicesInOrg.find((as) => as.id === ex.id),
      );
    }
  }

  const userOrganisations =
    req.params.uid && !req.params.uid.startsWith("inv-")
      ? await getOrganisationAndServiceForUserV2(req.params.uid)
      : undefined;
  const userAccessToSpecifiedOrganisation = userOrganisations
    ? userOrganisations.find(
        (x) =>
          x.organisation.id.toLowerCase() === req.params.orgId.toLowerCase(),
      )
    : undefined;
  const policyResults = await policyEngine.getPolicyApplicationResultsForUser(
    userAccessToSpecifiedOrganisation ? req.params.uid : undefined,
    req.params.orgId,
    externalServices.map((x) => x.id),
    req.id,
  );

  const available = externalServices.filter((service) =>
    policyResults.find(
      (result) =>
        result &&
        service.id.toLowerCase() === result.id.toLowerCase() &&
        result.serviceAvailableToUser === true,
    ),
  );

  const orgDetails = await getOrganisationRaw({
    by: { organisationId: req.params.orgId },
  });
  if (orgDetails?.category?.id === "054") {
    return externalServices.filter(
      (svc) =>
        svc.relyingParty?.client_id === "ukRlp" ||
        (svc.relyingParty?.client_id === "checkrecordteacher" &&
          available.includes(svc)),
    );
  }
  return available;
};

const get = async (req, res) => {
  if (!req.session.user) {
    return res.redirect("/approvals/users");
  }
  restoreInviteSession(req);

  if (
    req.user?.sub &&
    req.session.user.uid?.toLowerCase() === req.user.sub.toLowerCase() &&
    req.params.uid?.toLowerCase() !== req.user.sub.toLowerCase()
  ) {
    logger.warn(
      `Session conflict detected on GET associate-services — approver ${req.user.sub} ` +
        `has session uid matching their own account but route uid (${req.params.uid ?? "none"}) differs. ` +
        `Redirecting to /approvals/users to prevent crash.`,
    );
    res.flash(
      "info",
      "Your session was interrupted by activity in another tab. Please start the invite again.",
    );
    return res.redirect("/approvals/users");
  }

  if (
    req.params.uid &&
    req.session.user.uid &&
    req.session.user.uid.toLowerCase() !== req.params.uid.toLowerCase()
  ) {
    logger.warn(
      `Session uid mismatch on GET associate-services — session uid (${req.session.user.uid}) ` +
        `does not match route uid (${req.params.uid}). ` +
        `Likely a multi-tab session conflict. Redirecting to /approvals/users.`,
    );
    res.flash(
      "info",
      "Your session was interrupted by activity in another tab. Please start the invite again.",
    );
    return res.redirect("/approvals/users");
  }

  const isRemoveUserServiceUrl = isRemoveService(req);

  const organisationDetails = req.userOrganisations.find(
    (x) => x.organisation.id === req.params.orgId,
  );
  const externalServices = await getAllAvailableServices(req);
  const name = req.session.user
    ? `${req.session.user.firstName} ${req.session.user.lastName}`
    : "";
  const isInvite = req.session.user.isInvite;
  const title = isInvite
    ? "Select services"
    : isRemoveUserServiceUrl
      ? "Remove which service?"
      : isEditService(req)
        ? `Edit which service for ${name}`
        : `Select a service for ${name}`;
  const subHeading = isRemoveUserServiceUrl
    ? ""
    : isEditService(req)
      ? `This service will be edited on the user's account, assigned to organisation`
      : `This service will be added to the user’s account, assigned to organisation`;

  const isReviewServiceReqAmend =
    req.query.action === actions.REVIEW_SERVICE_REQ_ROLE ||
    req.query.action === actions.REVIEW_SERVICE_REQ_SERVICE;
  const model = {
    csrfToken: req.csrfToken(),
    name,
    user: req.session.user,
    validationMessages: {},
    backLink: buildBackLink(req),
    currentPage: "users",
    title,
    subHeading,
    organisationDetails,
    services: externalServices,
    selectedServices: req.session.user.services || [],
    isInvite,
    isReviewServiceReqAmend,
  };

  return renderAssociateServicesPage(req, res, model);
};

const validate = async (req) => {
  const name = req.session.user
    ? `${req.session.user.firstName} ${req.session.user.lastName}`
    : "";
  const isRemoveUserServiceUrl = isRemoveService(req);

  const title = isRemoveUserServiceUrl
    ? "Remove which service?"
    : isEditService(req)
      ? `Edit which service for ${name}`
      : `Select a service for ${name}`;
  const subHeading = isRemoveUserServiceUrl
    ? ""
    : isEditService(req)
      ? `This service will be edited on the user's account, assigned to organisation`
      : `This service will be added to the user’s account, assigned to organisation`;

  const organisationDetails = req.userOrganisations.find(
    (x) => x.organisation.id === req.params.orgId,
  );
  const externalServices = await getAllAvailableServices(req);

  let selectedServices = [];
  if (req.body.service && req.body.service instanceof Array) {
    selectedServices = req.body.service;
  } else if (req.body.service) {
    selectedServices = [req.body.service];
  }
  const model = {
    name,
    title,
    subHeading,
    user: req.session.user,
    backLink: buildBackLink(req),
    currentPage: "users",
    organisationDetails,
    services: externalServices,
    selectedServices,
    isInvite: req.session.user.isInvite,
    validationMessages: {},
  };
  if (!req.session.user.isInvite && model.selectedServices.length < 1) {
    if (isSelfManagement(req)) {
      model.validationMessages.services = "Please select a service";
    } else {
      model.validationMessages.services = "Select a service to continue";
    }
  }
  if (
    model.selectedServices &&
    model.selectedServices.filter(
      (sid) =>
        !externalServices.find((s) => s.id.toLowerCase() === sid.toLowerCase()),
    ).length > 0
  ) {
    model.validationMessages.services =
      "A service was selected that is no longer available";
  }
  return model;
};

const post = async (req, res) => {
  if (!req.session.user) {
    return res.redirect("/approvals/users");
  }
  restoreInviteSession(req);

  if (
    req.user?.sub &&
    req.session.user.uid?.toLowerCase() === req.user.sub.toLowerCase() &&
    req.params.uid?.toLowerCase() !== req.user.sub.toLowerCase()
  ) {
    logger.warn(
      `Session conflict detected in associateServices — approver ${req.user.sub} ` +
        `has session uid matching their own account but route uid (${req.params.uid ?? "none"}) differs. ` +
        `This indicates a multi-tab session conflict. ` +
        `Redirecting to /approvals/users to prevent unintended access modification.`,
    );
    res.flash(
      "info",
      "Your session was interrupted by activity in another tab. Please start the invite again.",
    );
    return res.redirect("/approvals/users");
  }

  const model = await validate(req);
  // persist current selection in session
  req.session.user.services = model.selectedServices.map((serviceId) => {
    const existingServiceSelections = req.session.user.services
      ? req.session.user.services.find((x) => x.serviceId === serviceId)
      : undefined;
    return {
      serviceId,
      roles: existingServiceSelections ? existingServiceSelections.roles : [],
    };
  });

  if (Object.keys(model.validationMessages).length > 0) {
    model.csrfToken = req.csrfToken();
    return renderAssociateServicesPage(req, res, model);
  }

  if (req.session.user.isInvite && model.selectedServices.length === 0) {
    return res.sessionRedirect(
      req.params.uid
        ? `/approvals/${req.params.orgId}/users/${req.params.uid}/confirm-details`
        : `/approvals/${req.params.orgId}/users/confirm-new-user`,
    );
  }

  const service = req.session.user.services[0].serviceId;
  const isEditServiceUrl = isEditService(req);
  const isRemoveUserServiceUrl = isRemoveService(req);
  const isReviewServiceReqAmendServiceUrl = isReviewServiceReqAmendService(req);

  if (isRemoveUserServiceUrl) {
    return res.sessionRedirect(
      `services/${service}/remove-service?manage_users=true&action=${actions.REMOVE_SERVICE}`,
    );
  } else if (isEditServiceUrl) {
    return res.sessionRedirect(
      `services/${service}?manage_users=true&action=${actions.EDIT_SERVICE}`,
    );
  } else if (isReviewServiceReqAmendServiceUrl) {
    return res.sessionRedirect(
      `associate-services/${service}?action=${actions.REVIEW_SERVICE_REQ_SERVICE}`,
    );
  }
  return res.sessionRedirect(`associate-services/${service}`);
};

module.exports = {
  get,
  post,
};
