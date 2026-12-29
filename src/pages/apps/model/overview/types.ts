import type { Dispatch, SetStateAction } from "react";
import type { DemoManagedApp } from "../../../../entities/app";

export type SetState<T> = Dispatch<SetStateAction<T>>;
export type AppDraft = DemoManagedApp | undefined;
