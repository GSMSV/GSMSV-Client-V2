import { useId, type FormEvent } from "react";
import type { DemoManagedApp } from "../../../../entities/app";
import { Modal } from "../DemoAppDialog";
import { Button } from "../../../../shared/ui/controls";
import { CardTitle, DeletePanel, Field, Subtitle } from "./styles";
import type { SetState } from "../../model/overview/types";

type AddEnvironmentDialogProps = {
  environmentName: string;
  environmentError: string;
  setEnvironmentName: SetState<string>;
  setEnvironmentError: SetState<string>;
  setAddingEnvironment: SetState<boolean>;
  addEnvironment: (event: FormEvent) => void;
};

export function AddEnvironmentDialog({
  environmentName,
  environmentError,
  setEnvironmentName,
  setEnvironmentError,
  setAddingEnvironment,
  addEnvironment,
}: AddEnvironmentDialogProps) {
  const titleId = useId();
  return (
    <Modal onClose={() => setAddingEnvironment(false)} titleId={titleId}>
      <CardTitle id={titleId}>환경 추가</CardTitle>
      <form onSubmit={addEnvironment}>
        <Field>
          환경 이름
          <input
            autoFocus
            maxLength={40}
            value={environmentName}
            onChange={event => {
              setEnvironmentName(event.currentTarget.value);
              setEnvironmentError("");
            }}
          />
        </Field>
        <Subtitle>환경은 3개까지 만들 수 있습니다.</Subtitle>
        {environmentError && <Subtitle role="alert">{environmentError}</Subtitle>}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 16 }}>
          <Button type="button" variant="secondary" onClick={() => setAddingEnvironment(false)}>취소</Button>
          <Button type="submit">환경 추가</Button>
        </div>
      </form>
    </Modal>
  );
}

type DeleteAppDialogProps = {
  app: DemoManagedApp;
  deleteName: string;
  setDeleteName: SetState<string | undefined>;
  deleteApp: () => void;
};

export function DeleteAppDialog({ app, deleteName, setDeleteName, deleteApp }: DeleteAppDialogProps) {
  const titleId = useId();
  return (
    <Modal onClose={() => setDeleteName(undefined)} titleId={titleId}>
      <DeletePanel open titleId={titleId} title={`${app.name}을 삭제하시겠습니까?`}
        description="아래 항목이 모두 지워집니다. 지운 앱은 되살릴 수 없습니다."
        items={`· 서비스 ${app.services.length}개 (${app.services.map(service => service.name).join(", ")})
· 환경 ${app.environments.length}개 (${app.environments.map(environment => environment.name).join(", ")})
· 배포 기록과 변수`}
        fieldLabel="확인하려면 앱 이름을 입력하세요" confirmationName={app.name}
        value={deleteName} onValueChange={setDeleteName} onCancel={() => setDeleteName(undefined)} onConfirm={deleteApp}
        caption="연결한 Database는 지워지지 않습니다." confirmLabel="앱 삭제" hint={`${app.name}을 정확하게 입력하세요`} />
    </Modal>
  );
}
