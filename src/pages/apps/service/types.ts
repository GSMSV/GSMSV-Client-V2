import type { Dispatch, SetStateAction } from "react";
import type { DemoAppVariable, DemoDeployment } from "../../../entities/app/demo";

export type VariableChanges = { variables?: DemoAppVariable[]; databaseId?: string };
export type ServiceDialog =
  | { kind: "deploy" | "rollback"; deployment: DemoDeployment }
  | { kind: "variables"; changes: VariableChanges }
  | { kind: "port" | "read-only" | "domain" };

export type SetState<T> = Dispatch<SetStateAction<T>>;
