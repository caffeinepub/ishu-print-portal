import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Job, JobId } from "../backend";
import { ExternalBlob } from "../backend";
import { useActor } from "./useActor";

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllJobs() {
  const { actor, isFetching } = useActor();
  return useQuery<Job[]>({
    queryKey: ["allJobs"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllJobs();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMyJobs() {
  const { actor, isFetching } = useActor();
  return useQuery<Job[]>({
    queryKey: ["myJobs"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyJobs();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSubmitJob() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      copies: number;
      paperSize: string;
      colorMode: string;
      notes: string;
      file: File;
    }) => {
      if (!actor) throw new Error("Not connected");
      const arrayBuffer = await params.file.arrayBuffer();
      const uint8 = new Uint8Array(arrayBuffer);
      const blob = ExternalBlob.fromBytes(uint8);
      return actor.submitJob(
        BigInt(params.copies),
        params.paperSize,
        params.colorMode,
        params.notes,
        blob,
        params.file.name,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myJobs"] });
      queryClient.invalidateQueries({ queryKey: ["allJobs"] });
    },
  });
}

export function useMarkPrinted() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: JobId) => {
      if (!actor) throw new Error("Not connected");
      return actor.markJobPrinted(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allJobs"] });
    },
  });
}

export function useDeleteJob() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: JobId) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteJob(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allJobs"] });
    },
  });
}

export function useDeleteOldJobs() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteOldJobs();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allJobs"] });
    },
  });
}
