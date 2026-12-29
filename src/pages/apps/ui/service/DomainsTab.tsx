import type { DemoManagedApp, DemoManagedService } from "../../../../entities/app";
import { TextField } from "../../../../shared/ui/controls";
import { Octicon } from "../../../../shared/ui/icons";
import { Card, CardTitle, InfoIcon, InfoRow, InfoText } from "./styles";
import type { SetState } from "../../model/service/types";

type DomainsTabProps = {
  app: DemoManagedApp;
  service: DemoManagedService;
  canManage: boolean;
  expired: boolean;
  domainDraft: string | undefined;
  setDomainDraft: SetState<string | undefined>;
};

export function DomainsTab({ app, service, canManage, expired, domainDraft, setDomainDraft }: DomainsTabProps) {
  return (
    <>
      <Card>
        <CardTitle>production 주소</CardTitle>
        <TextField
          id="demo-service-domain"
          label="서브도메인"
          value={domainDraft ?? service.subdomain}
          disabled={!canManage || expired || service.type !== "웹"}
          hint={`주소는 https://${domainDraft ?? service.subdomain}.{앱 도메인}입니다. production만 직접 정할 수 있습니다.`}
          onChange={(event) => setDomainDraft(event.currentTarget.value)}
        />
      </Card>
      <Card>
        <CardTitle>다른 환경</CardTitle>
        <InfoRow>
          <InfoIcon aria-hidden="true"><Octicon name="globe" size={16} /></InfoIcon>
          <InfoText>
            <span>staging</span>
            <strong>{app.name}-staging.{"{앱 도메인}"}</strong>
            <small>자동으로 붙는 이름이라 바꿀 수 없습니다.</small>
          </InfoText>
        </InfoRow>
        <InfoRow>
          <InfoIcon aria-hidden="true"><Octicon name="globe" size={16} /></InfoIcon>
          <InfoText>
            <span>PR 미리보기</span>
            <strong>{app.name}-pr-&#123;번호&#125;.{"{앱 도메인}"}</strong>
            <small>PR 미리보기를 켜면 PR마다 생기고, 7일 뒤 정리됩니다.</small>
          </InfoText>
        </InfoRow>
      </Card>
    </>
  );
}
