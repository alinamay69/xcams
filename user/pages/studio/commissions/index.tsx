import { FormatTranslation } from '@components/translation/FormatTranslation';
import dynamic from 'next/dynamic';

const PageTitle = dynamic(() => import('@components/common/page-title'));
const PageHeader = dynamic(() => import('@components/common/layout/page-header'));
const StudioModelCommissions = dynamic(() => import('@components/studio/studio-model-commissions'));

function StudioModelsPage() {
  return (
    <div className="studio-commisson-background">
      <PageTitle id="common:modelCommissions" />
      <PageHeader title={<FormatTranslation id="common:commission" />} />
      <div className="studio-commisson-box">
        <StudioModelCommissions />
      </div>
    </div>
  );
}
StudioModelsPage.authenticate = 'studio';
StudioModelsPage.layout = 'primary';

export default StudioModelsPage;
