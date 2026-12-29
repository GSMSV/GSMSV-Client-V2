import type { DemoAppVariable } from "../../../../entities/app";
import type { listDemoDatabases } from "../../../../entities/database";
import { Button, SelectField, Switch, TextField } from "../../../../shared/ui/controls";
import { Octicon } from "../../../../shared/ui/icons";
import { CodeLines } from "./CodeLines";
import {
  Card,
  CardHeader,
  CardTitle,
  Help,
  InfoActions,
  InfoIcon,
  InfoRow,
  InfoText,
  StateBanner,
  ToggleRow,
  ToggleText,
} from "./styles";
import type { ServiceDialog, SetState, VariableChanges } from "../../model/service/types";

type VariablesTabProps = {
  variables: DemoAppVariable[];
  variableSize: number;
  canManage: boolean;
  expired: boolean;
  variablesEditing: boolean;
  setVariablesEditing: SetState<boolean>;
  editingVariableKey: string | undefined;
  setEditingVariableKey: SetState<string | undefined>;
  editingVariableValue: string;
  setEditingVariableValue: SetState<string>;
  setVariableChanges: SetState<VariableChanges>;
  variableKey: string;
  setVariableKey: SetState<string>;
  variableValue: string;
  setVariableValue: SetState<string>;
  variableSecret: boolean;
  setVariableSecret: SetState<boolean>;
  clearVariableInput: () => void;
  databases: ReturnType<typeof listDemoDatabases>;
  databaseId: string;
  onOpenDialog: (dialog: ServiceDialog) => void;
};

export function VariablesTab({
  variables,
  variableSize,
  canManage,
  expired,
  variablesEditing,
  setVariablesEditing,
  editingVariableKey,
  setEditingVariableKey,
  editingVariableValue,
  setEditingVariableValue,
  setVariableChanges,
  variableKey,
  setVariableKey,
  variableValue,
  setVariableValue,
  variableSecret,
  setVariableSecret,
  clearVariableInput,
  databases,
  databaseId,
  onOpenDialog,
}: VariablesTabProps) {
  return (
    <>
      <StateBanner
        tone="neutral"
        icon={<Octicon name="lock" size={20} />}
        title="비밀 변수는 저장한 뒤 다시 볼 수 없습니다"
        description="일반 변수는 이 앱을 볼 수 있는 사람 모두가 볼 수 있습니다. API 키처럼 숨길 값은 비밀로 저장하세요."
      />
      <Card>
        <CardHeader>
          <CardTitle>
            등록된 변수 · {variables.length}개 · {(variableSize / 1024).toFixed(1)} / 32 KB
          </CardTitle>
          <Button
            variant="secondary"
            icon={<Octicon name="pencil" size={16} />}
            onClick={() => canManage && !expired ? setVariablesEditing(value => !value) : onOpenDialog({ kind: "read-only" })}
          >
            {variablesEditing ? "편집 완료" : "변수 편집"}
          </Button>
        </CardHeader>
        {variables.map((variable) => (
          <InfoRow key={variable.key}>
            <InfoIcon aria-hidden="true"><Octicon name="key" size={16} /></InfoIcon>
            <InfoText>
              <span>{variable.key}</span>
              <strong>
                {variable.secret
                  ? "비밀 · 저장한 뒤 다시 볼 수 없습니다"
                  : variable.value}
              </strong>
            </InfoText>
            {canManage && !expired && (variablesEditing || variable.secret) && (
              <InfoActions>
                {editingVariableKey === variable.key ? (
                  <>
                    <TextField
                      autoFocus
                      aria-label={`${variable.key} 값`}
                      type={variable.secret ? "password" : "text"}
                      value={editingVariableValue}
                      onChange={event => setEditingVariableValue(event.currentTarget.value)}
                    />
                    <Button
                      variant="ghost"
                      icon={<Octicon name="check" size={16} />}
                      onClick={() => {
                        setVariableChanges(current => ({
                          ...current,
                          variables: variables.map(item => item.key === variable.key
                            ? { ...item, value: editingVariableValue }
                            : item),
                        }));
                        setEditingVariableKey(undefined);
                      }}
                    >저장</Button>
                    <Button variant="ghost" onClick={() => setEditingVariableKey(undefined)}>취소</Button>
                  </>
                ) : <Button
                  variant="ghost"
                  icon={<Octicon name="pencil" size={16} />}
                  onClick={() => {
                    setEditingVariableKey(variable.key);
                    setEditingVariableValue(variable.secret ? "" : variable.value);
                  }}
                >값 바꾸기</Button>}
                <Button
                  variant="ghost"
                  icon={<Octicon name="trashcan" size={16} />}
                  onClick={() =>
                    setVariableChanges(current => ({ ...current, variables: variables.filter(item => item.key !== variable.key) }))
                  }
                >
                  지우기
                </Button>
              </InfoActions>
            )}
          </InfoRow>
        ))}
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>새 변수</CardTitle>
          <Button
            variant="ghost"
            icon={<Octicon name="trashcan" size={16} />}
            disabled={!canManage || expired}
            onClick={clearVariableInput}
          >
            이 행 삭제
          </Button>
        </CardHeader>
        <TextField
          id="demo-new-variable-key"
          label="키"
          disabled={!canManage || expired}
          value={variableKey}
          onChange={(event) => setVariableKey(event.currentTarget.value)}
        />
        <TextField
          label="값"
          value={variableValue}
          disabled={!canManage || expired}
          type={variableSecret ? "password" : "text"}
          onChange={(event) => setVariableValue(event.currentTarget.value)}
        />
        <ToggleRow>
          <ToggleText>
            <strong>비밀로 저장</strong>
            <span>켜면 저장한 뒤 값을 다시 볼 수 없습니다. 바꾸기와 지우기만 할 수 있습니다.</span>
          </ToggleText>
          <Switch
            label=""
            ariaLabel="비밀로 저장"
            checked={variableSecret}
            disabled={!canManage || expired}
            onChange={setVariableSecret}
          />
        </ToggleRow>
      </Card>
      <Card>
        <CardTitle>Database 연결</CardTitle>
        <SelectField
          label="연결할 Database"
          value={databases.find(database => database.grn === databaseId || database.grn.endsWith(`:${databaseId}`))?.grn ?? ""}
          disabled={!canManage || expired}
          options={[
            { value: "", label: "연결하지 않음" },
            ...databases.map(database => ({ value: database.grn, label: `${database.name} · ${database.engine === "mysql" ? "MySQL" : "PostgreSQL"}` })),
          ]}
          onChange={(value) => setVariableChanges(current => ({ ...current, databaseId: value }))}
        />
        <Help>
          환경마다 자기 Database를 연결합니다. 연결하면 접속 정보가 변수로
          들어가고, staging은 따로 연결합니다.
        </Help>
      </Card>
      <Card>
        <CardTitle>
          <Octicon name="code" size={16} />
          코드에서 쓰기 · Node.js
        </CardTitle>
        <CodeLines
          numbered
          lines={[
            "const apiKey = process.env.MAIL_API_KEY;",
            "const port = process.env.PORT; // GSMSV가 넣어요",
          ]}
        />
        <Help>
          저장하면 빌드 없이 서비스가 다시 시작됩니다. PORT처럼 GSMSV가 쓰는
          이름은 만들 수 없습니다.
        </Help>
      </Card>
    </>
  );
}
