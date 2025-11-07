import { reportContentService } from '@services/report-content.service';
import {
  Button, Form, Input, message,
  Modal, Select
} from 'antd';
import React, {
  forwardRef, useEffect, useState
} from 'react';
import { useSelector } from 'react-redux';
import { IReportCategy } from 'src/interfaces';

const Option = Select;

interface IProps {
  mediaContent: any;
  showReportContentPopup: boolean;
  submitting: boolean;
  hideReportContentPopup: Function;
  handleReportContent: any;
}

const ReportContentPopup = forwardRef<any, any>(({
  mediaContent,
  showReportContentPopup,
  submitting,
  hideReportContentPopup,
  handleReportContent
}: IProps, ref) => {
  const [reportCategories, setReportCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const loggedIn = useSelector((state: any) => state.auth.loggedIn);

  useEffect(() => {
    if (loggedIn) {
      const getReportCategory = async () => {
        try {
          setLoading(true);
          const resp = await reportContentService.getReportCategoryList();
          setReportCategories(resp.data.data);
        } catch (e) {
          const error = await e;
          message.error(error.message || 'Error occured, please try again later');
        } finally {
          setLoading(false);
        }
      };
      loggedIn && getReportCategory();
    }
  }, []);

  return (
    <Modal
      className="popup"
      title={`Report ${mediaContent?.name || 'media'}`}
      width={500}
      visible={showReportContentPopup}
      onCancel={() => hideReportContentPopup()}
      footer={null}
    >
      <Form
        ref={ref}
        layout="vertical"
        onFinish={handleReportContent}
        onFinishFailed={() => message.error('Please complete the required fields.')}
      >
        <Form.Item
          name="title"
          rules={[{ required: true, message: 'Please select the report category to report!' }]}
        >
          <Select placeholder="Please select a report category">
            {reportCategories && reportCategories.map((report: IReportCategy) => (
              <Option key={report.slug} value={report.slug}>{report.title}</Option>
            ))}
          </Select>
        </Form.Item>
        <Form.Item name="description">
          <Input.TextArea
            placeholder="Please describe in detail what you want to report"
            rows={5}
          />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit" loading={loading || submitting} disabled={submitting}>
            Submit
          </Button>
        </Form.Item>
      </Form>
    </Modal>
  );
});

export default ReportContentPopup;
