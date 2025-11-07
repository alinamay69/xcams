import withPrivileges from '@components/auth/privileges';
import { PRIVILEGES } from '@lib/utils';
import { reportContentService } from '@services/report-content.service';
import {
  Card, Form, Tag
} from 'antd';
import nextCookie from 'next-cookies';
import { connect } from 'react-redux';

interface IProps {
  data: any;
}

function ReportPages({
  data
}: IProps) {
  return (
    <Form
      initialValues={
          data || null
        }
      labelCol={{ span: 4 }}
      wrapperCol={{ span: 20 }}
    >
      <Form.Item label="Title" name="title">
        <Tag color="magenta">{data?.title}</Tag>
      </Form.Item>
      <Form.Item label="Reporter" name="user">
        <div>{data?.user}</div>
      </Form.Item>
      <Form.Item label="Model" name="performer">
        <div>{data?.performer}</div>
      </Form.Item>
      <Form.Item name="description" label="Description">
        <Card style={{ wordWrap: 'break-word' }}>{data?.description}</Card>
      </Form.Item>
      <Form.Item label="Image Stream">
        <img src={data?.file} alt="" />
      </Form.Item>
    </Form>
  );
}

ReportPages.getInitialProps = async (ctx) => {
  const { query } = ctx;
  try {
    if (query.data) return { data: JSON.parse(query.data) };
    if (query.id) {
      const { token } = nextCookie(ctx);
      const resp = await reportContentService.findById(query.id, {
        Authorization: token
      });
      return {
        data: resp.data
      };
    }
    return {};
  } catch (e) {
    const error = await e;
    // eslint-disable-next-line no-console
    console.log(error);
  }
  return null;
};

const mapStates = (state: any) => ({
  loggedIn: state.auth.loggedIn,
  currentUser: state.user.current
});

export default connect(mapStates)(withPrivileges(ReportPages, [PRIVILEGES.REPORT_CONTENT]));
