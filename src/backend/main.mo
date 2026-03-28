import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Iter "mo:core/Iter";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Principal "mo:core/Principal";
import List "mo:core/List";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";

actor {
  include MixinStorage();

  // Domain Types

  type JobId = Nat;

  type Job = {
    copies : Nat;
    paperSize : Text;
    colorMode : Text;
    notes : Text;
    blob : Storage.ExternalBlob;
    jobId : JobId;
    timestamp : Time.Time;
    status : JobStatus;
    filename : Text;
    owner : Principal;
  };

  type JobStatus = {
    #pending;
    #printed;
  };

  // Access control
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Utilities

  module Job {
    public func compare(job1 : Job, job2 : Job) : Order.Order {
      Nat.compare(job1.jobId, job2.jobId);
    };
  };

  // State

  let jobs = Map.empty<JobId, Job>();
  var nextJobId = 0;

  // Update functions

  public shared ({ caller }) func submitJob(copies : Nat, paperSize : Text, colorMode : Text, notes : Text, blob : Storage.ExternalBlob, filename : Text) : async JobId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can submit print jobs");
    };
    if (copies == 0) { Runtime.trap("Copies must be greater than 0") };
    nextJobId += 1;
    let job = {
      copies;
      paperSize;
      colorMode;
      notes;
      blob;
      jobId = nextJobId;
      timestamp = Time.now();
      status = #pending;
      filename;
      owner = caller;
    };
    jobs.add(nextJobId, job);
    nextJobId;
  };

  public shared ({ caller }) func markJobPrinted(id : JobId) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can mark jobs as printed");
    };
    switch (jobs.get(id)) {
      case (null) { Runtime.trap("Job not found") };
      case (?job) {
        let updatedJob = {
          job with
          status = #printed;
        };
        jobs.add(id, updatedJob);
      };
    };
  };

  public shared ({ caller }) func deleteJob(id : JobId) : async () {
    switch (jobs.get(id)) {
      case (null) { Runtime.trap("Job not found") };
      case (?job) {
        if (caller != job.owner and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Only the job owner or admins can delete this job");
        };
        jobs.remove(id);
      };
    };
  };

  public shared ({ caller }) func deleteOldJobs() : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can delete old jobs");
    };
    let now = Time.now();
    let day = 24 * 60 * 60 * 1000000000;
    for ((id, job) in jobs.entries()) {
      if (now - job.timestamp > day) {
        jobs.remove(id);
      };
    };
  };

  // Query functions

  public query ({ caller }) func getMyJobs() : async [Job] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their jobs");
    };
    jobs.values().toArray().filter(func(job) { job.owner == caller }).sort();
  };

  public query ({ caller }) func getAllJobs() : async [Job] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view all jobs");
    };
    jobs.values().toArray().sort();
  };

  public query ({ caller }) func getPendingJobs() : async [Job] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view pending jobs");
    };
    let list = List.empty<Job>();
    for ((_, job) in jobs.entries()) {
      if (job.status == #pending) {
        list.add(job);
      };
    };
    list.toArray().sort();
  };

  public query ({ caller }) func getPrintedJobs() : async [Job] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view printed jobs");
    };
    let list = List.empty<Job>();
    for ((_, job) in jobs.entries()) {
      if (job.status == #printed) {
        list.add(job);
      };
    };
    list.toArray().sort();
  };
};
