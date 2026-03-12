import Map "mo:core/Map";
import Set "mo:core/Set";
import List "mo:core/List";
import Array "mo:core/Array";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Order "mo:core/Order";
import Float "mo:core/Float";
import Principal "mo:core/Principal";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";

actor {
  // Components
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  include MixinStorage();

  // User Profile Type
  public type UserProfile = {
    name : Text;
    role : Text; // "admin" or "technician"
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  // User Profile Functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Admin guard for shared functions
  func assertAdmin(caller : Principal) {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Admin privileges required");
    };
  };

  // Technician or Admin guard
  func assertTechnicianOrAdmin(caller : Principal) {
    let role = AccessControl.getUserRole(accessControlState, caller);
    if (role != #admin and role != #user) {
      Runtime.trap("Technician or admin privileges required");
    };
  };

  // User guard (for query functions)
  func assertUser(caller : Principal) {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: User privileges required");
    };
  };

  // Type Definitions
  public type Project = {
    id : Nat;
    name : Text;
    location : Text;
    date : Text;
    cableType : Text;
    description : Text;
    status : Text;
    createdAt : Text;
    createdBy : Principal;
    technicianName : Text;
  };

  public type TubeRecord = {
    id : Nat;
    projectId : Nat;
    tubeNumber : Nat;
    tubeColor : Text;
    fiberCount : Nat;
    notes : Text;
  };

  public type LossTest = {
    id : Nat;
    projectId : Nat;
    fiberLabel : Text;
    tubeColor : Text;
    wavelength : Text;
    directionAB : Float;
    directionBA : Float;
    passFailThreshold : Float;
    passed : Bool;
    testDate : Text;
    testedBy : Text;
    notes : Text;
  };

  public type OTDRRecord = {
    id : Nat;
    projectId : Nat;
    fiberLabel : Text;
    tubeColor : Text;
    wavelength : Text;
    distanceKm : Float;
    totalLoss : Float;
    maxReflectance : Float;
    eventCount : Nat;
    passed : Bool;
    testDate : Text;
    testedBy : Text;
    notes : Text;
    fileReference : Text;
  };

  public type VFLRecord = {
    id : Nat;
    projectId : Nat;
    fiberLabel : Text;
    tubeColor : Text;
    result : Text;
    faultLocation : Text;
    testDate : Text;
    testedBy : Text;
    notes : Text;
  };

  public type GeneralTest = {
    id : Nat;
    projectId : Nat;
    testType : Text;
    fiberLabel : Text;
    value : Float;
    unit : Text;
    passed : Bool;
    testDate : Text;
    testedBy : Text;
    notes : Text;
  };

  public type PhotoRecord = {
    id : Nat;
    projectId : Nat;
    blobId : Text;
    caption : Text;
    uploadedAt : Text;
    uploadedBy : Text;
  };

  public type ProjectSummary = {
    projectId : Nat;
    tubeRecordCount : Nat;
    lossTestCount : Nat;
    lossTestPassCount : Nat;
    lossTestFailCount : Nat;
    otdrRecordCount : Nat;
    otdrRecordPassCount : Nat;
    otdrRecordFailCount : Nat;
    vflRecordCount : Nat;
    vflRecordPassCount : Nat;
    vflRecordFailCount : Nat;
    generalTestCount : Nat;
    generalTestPassCount : Nat;
    generalTestFailCount : Nat;
    photoRecordCount : Nat;
  };

  // Persistent Collections
  let projects = Map.empty<Nat, Project>();
  let tubeRecords = Map.empty<Nat, TubeRecord>();
  let lossTests = Map.empty<Nat, LossTest>();
  let otdrRecords = Map.empty<Nat, OTDRRecord>();
  let vflRecords = Map.empty<Nat, VFLRecord>();
  let generalTests = Map.empty<Nat, GeneralTest>();
  let photoRecords = Map.empty<Nat, PhotoRecord>();

  // Project counter
  var nextProjectId = 1;
  var nextTubeRecordId = 1;
  var nextLossTestId = 1;
  var nextOTDRRecordId = 1;
  var nextVFLRecordId = 1;
  var nextGeneralTestId = 1;
  var nextPhotoId = 1;

  // CRUD Operations

  // Project
  public shared ({ caller }) func createProject(project : Project) : async Nat {
    assertTechnicianOrAdmin(caller);
    let id = nextProjectId;
    nextProjectId += 1;
    let newProject = { project with id };
    projects.add(id, newProject);
    id;
  };

  public shared ({ caller }) func updateProject(project : Project) : async () {
    assertTechnicianOrAdmin(caller);
    if (not projects.containsKey(project.id)) {
      Runtime.trap("Project not found");
    };
    projects.add(project.id, project);
  };

  public shared ({ caller }) func deleteProject(id : Nat) : async () {
    assertAdmin(caller);
    if (not projects.containsKey(id)) {
      Runtime.trap("Project not found");
    };
    projects.remove(id);
  };

  public query ({ caller }) func getProject(id : Nat) : async ?Project {
    assertUser(caller);
    projects.get(id);
  };

  public query ({ caller }) func getAllProjects() : async [Project] {
    assertUser(caller);
    projects.values().toArray();
  };

  // TubeRecord
  public shared ({ caller }) func createTubeRecord(record : TubeRecord) : async Nat {
    assertTechnicianOrAdmin(caller);
    let id = nextTubeRecordId;
    nextTubeRecordId += 1;
    let newRecord = { record with id };
    tubeRecords.add(id, newRecord);
    id;
  };

  public shared ({ caller }) func updateTubeRecord(record : TubeRecord) : async () {
    assertTechnicianOrAdmin(caller);
    if (not tubeRecords.containsKey(record.id)) {
      Runtime.trap("Tube record not found");
    };
    tubeRecords.add(record.id, record);
  };

  public shared ({ caller }) func deleteTubeRecord(id : Nat) : async () {
    assertAdmin(caller);
    if (not tubeRecords.containsKey(id)) {
      Runtime.trap("Tube record not found");
    };
    tubeRecords.remove(id);
  };

  public query ({ caller }) func getTubeRecord(id : Nat) : async ?TubeRecord {
    assertUser(caller);
    tubeRecords.get(id);
  };

  public query ({ caller }) func getTubeRecordsByProject(projectId : Nat) : async [TubeRecord] {
    assertUser(caller);
    let filtered = tubeRecords.values().toArray().filter(func(record) { record.projectId == projectId });
    filtered;
  };

  // LossTest
  public shared ({ caller }) func createLossTest(test : LossTest) : async Nat {
    assertTechnicianOrAdmin(caller);
    let id = nextLossTestId;
    nextLossTestId += 1;
    let newTest = { test with id };
    lossTests.add(id, newTest);
    id;
  };

  public shared ({ caller }) func updateLossTest(test : LossTest) : async () {
    assertTechnicianOrAdmin(caller);
    if (not lossTests.containsKey(test.id)) {
      Runtime.trap("Loss test not found");
    };
    lossTests.add(test.id, test);
  };

  public shared ({ caller }) func deleteLossTest(id : Nat) : async () {
    assertAdmin(caller);
    if (not lossTests.containsKey(id)) {
      Runtime.trap("Loss test not found");
    };
    lossTests.remove(id);
  };

  public query ({ caller }) func getLossTest(id : Nat) : async ?LossTest {
    assertUser(caller);
    lossTests.get(id);
  };

  public query ({ caller }) func getLossTestsByProject(projectId : Nat) : async [LossTest] {
    assertUser(caller);
    let filtered = lossTests.values().toArray().filter(func(test) { test.projectId == projectId });
    filtered;
  };

  // OTDRRecord
  public shared ({ caller }) func createOtdrRecord(record : OTDRRecord) : async Nat {
    assertTechnicianOrAdmin(caller);
    let id = nextOTDRRecordId;
    nextOTDRRecordId += 1;
    let newRecord = { record with id };
    otdrRecords.add(id, newRecord);
    id;
  };

  public shared ({ caller }) func updateOtdrRecord(record : OTDRRecord) : async () {
    assertTechnicianOrAdmin(caller);
    if (not otdrRecords.containsKey(record.id)) {
      Runtime.trap("OTDR record not found");
    };
    otdrRecords.add(record.id, record);
  };

  public shared ({ caller }) func deleteOtdrRecord(id : Nat) : async () {
    assertAdmin(caller);
    if (not otdrRecords.containsKey(id)) {
      Runtime.trap("OTDR record not found");
    };
    otdrRecords.remove(id);
  };

  public query ({ caller }) func getOtdrRecord(id : Nat) : async ?OTDRRecord {
    assertUser(caller);
    otdrRecords.get(id);
  };

  public query ({ caller }) func getOtdrRecordsByProject(projectId : Nat) : async [OTDRRecord] {
    assertUser(caller);
    let filtered = otdrRecords.values().toArray().filter(func(record) { record.projectId == projectId });
    filtered;
  };

  // VFLRecord
  public shared ({ caller }) func createVflRecord(record : VFLRecord) : async Nat {
    assertTechnicianOrAdmin(caller);
    let id = nextVFLRecordId;
    nextVFLRecordId += 1;
    let newRecord = { record with id };
    vflRecords.add(id, newRecord);
    id;
  };

  public shared ({ caller }) func updateVflRecord(record : VFLRecord) : async () {
    assertTechnicianOrAdmin(caller);
    if (not vflRecords.containsKey(record.id)) {
      Runtime.trap("VFL record not found");
    };
    vflRecords.add(record.id, record);
  };

  public shared ({ caller }) func deleteVflRecord(id : Nat) : async () {
    assertAdmin(caller);
    if (not vflRecords.containsKey(id)) {
      Runtime.trap("VFL record not found");
    };
    vflRecords.remove(id);
  };

  public query ({ caller }) func getVflRecord(id : Nat) : async ?VFLRecord {
    assertUser(caller);
    vflRecords.get(id);
  };

  public query ({ caller }) func getVflRecordsByProject(projectId : Nat) : async [VFLRecord] {
    assertUser(caller);
    let filtered = vflRecords.values().toArray().filter(func(record) { record.projectId == projectId });
    filtered;
  };

  // GeneralTest
  public shared ({ caller }) func createGeneralTest(test : GeneralTest) : async Nat {
    assertTechnicianOrAdmin(caller);
    let id = nextGeneralTestId;
    nextGeneralTestId += 1;
    let newTest = { test with id };
    generalTests.add(id, newTest);
    id;
  };

  public shared ({ caller }) func updateGeneralTest(test : GeneralTest) : async () {
    assertTechnicianOrAdmin(caller);
    if (not generalTests.containsKey(test.id)) {
      Runtime.trap("General test not found");
    };
    generalTests.add(test.id, test);
  };

  public shared ({ caller }) func deleteGeneralTest(id : Nat) : async () {
    assertAdmin(caller);
    if (not generalTests.containsKey(id)) {
      Runtime.trap("General test not found");
    };
    generalTests.remove(id);
  };

  public query ({ caller }) func getGeneralTest(id : Nat) : async ?GeneralTest {
    assertUser(caller);
    generalTests.get(id);
  };

  public query ({ caller }) func getGeneralTestsByProject(projectId : Nat) : async [GeneralTest] {
    assertUser(caller);
    let filtered = generalTests.values().toArray().filter(func(test) { test.projectId == projectId });
    filtered;
  };

  // PhotoRecord
  public shared ({ caller }) func createPhotoRecord(record : PhotoRecord) : async Nat {
    assertTechnicianOrAdmin(caller);
    let id = nextPhotoId;
    nextPhotoId += 1;
    let newRecord = { record with id };
    photoRecords.add(id, newRecord);
    id;
  };

  public shared ({ caller }) func updatePhotoRecord(record : PhotoRecord) : async () {
    assertTechnicianOrAdmin(caller);
    if (not photoRecords.containsKey(record.id)) {
      Runtime.trap("Photo record not found");
    };
    photoRecords.add(record.id, record);
  };

  public shared ({ caller }) func deletePhotoRecord(id : Nat) : async () {
    assertAdmin(caller);
    if (not photoRecords.containsKey(id)) {
      Runtime.trap("Photo record not found");
    };
    photoRecords.remove(id);
  };

  public query ({ caller }) func getPhotoRecord(id : Nat) : async ?PhotoRecord {
    assertUser(caller);
    photoRecords.get(id);
  };

  public query ({ caller }) func getPhotoRecordsByProject(projectId : Nat) : async [PhotoRecord] {
    assertUser(caller);
    let filtered = photoRecords.values().toArray().filter(func(record) { record.projectId == projectId });
    filtered;
  };

  // Project Summary
  public query ({ caller }) func getProjectSummary(projectId : Nat) : async ProjectSummary {
    assertUser(caller);
    
    let tubeRecordsArray = tubeRecords.values().toArray().filter(func(r) { r.projectId == projectId });
    let lossTestsArray = lossTests.values().toArray().filter(func(t) { t.projectId == projectId });
    let otdrRecordsArray = otdrRecords.values().toArray().filter(func(r) { r.projectId == projectId });
    let vflRecordsArray = vflRecords.values().toArray().filter(func(r) { r.projectId == projectId });
    let generalTestsArray = generalTests.values().toArray().filter(func(t) { t.projectId == projectId });
    let photoRecordsArray = photoRecords.values().toArray().filter(func(r) { r.projectId == projectId });

    let lossTestPassCount = lossTestsArray.filter(func(t) { t.passed }).size();
    let lossTestFailCount = lossTestsArray.size() - lossTestPassCount;

    let otdrRecordPassCount = otdrRecordsArray.filter(func(r) { r.passed }).size();
    let otdrRecordFailCount = otdrRecordsArray.size() - otdrRecordPassCount;

    let vflRecordPassCount = vflRecordsArray.filter(func(r) { r.result == "pass" }).size();
    let vflRecordFailCount = vflRecordsArray.size() - vflRecordPassCount;

    let generalTestPassCount = generalTestsArray.filter(func(t) { t.passed }).size();
    let generalTestFailCount = generalTestsArray.size() - generalTestPassCount;

    {
      projectId = projectId;
      tubeRecordCount = tubeRecordsArray.size();
      lossTestCount = lossTestsArray.size();
      lossTestPassCount = lossTestPassCount;
      lossTestFailCount = lossTestFailCount;
      otdrRecordCount = otdrRecordsArray.size();
      otdrRecordPassCount = otdrRecordPassCount;
      otdrRecordFailCount = otdrRecordFailCount;
      vflRecordCount = vflRecordsArray.size();
      vflRecordPassCount = vflRecordPassCount;
      vflRecordFailCount = vflRecordFailCount;
      generalTestCount = generalTestsArray.size();
      generalTestPassCount = generalTestPassCount;
      generalTestFailCount = generalTestFailCount;
      photoRecordCount = photoRecordsArray.size();
    };
  };
};
