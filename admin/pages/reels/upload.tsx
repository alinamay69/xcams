import withPrivileges from '@components/auth/privileges';
import { BreadcrumbComponent } from '@components/common';
import Page from '@components/common/layout/page';
import { FormUploadReels } from '@components/reels/form-upload-video-reels';
import { PRIVILEGES } from '@lib/utils';
import { reelsService } from '@services/reels.service';
import { message } from 'antd';
import Layout from 'antd/lib/layout/layout';
import Head from 'next/head';
import Router from 'next/router';
import { PureComponent } from 'react';
import { IVideo } from 'src/interfaces';

interface IFiles {
  fieldname: string;
  file: File;
}

class UploadReels extends PureComponent {
  state = {
    uploading: false,
    uploadPercentage: 0
  };

  _files: {
    thumbnail: File;
    video: File;
    teaser: File;
  } = {
      thumbnail: null,
      video: null,
      teaser: null
    };

  onUploading(resp: any) {
    this.setState({ uploadPercentage: resp.percentage });
  }

  beforeUpload(file: File, field: string) {
    this._files[field] = file;
  }

  async submit(payload: IVideo) {
    const data = { ...payload };
    if (!data.performerId) {
      message.error('Please select a model!');
      return;
    }
    if (!this._files.video) {
      message.error('Please select a video!');
      return;
    }
    const files = Object.keys(this._files).reduce((f, key) => {
      if (this._files[key]) {
        f.push({
          fieldname: key,
          file: this._files[key] || null
        });
      }
      return f;
    }, [] as IFiles[]) as [IFiles];
    await this.setState({
      uploading: true
    });
    try {
      await reelsService.uploadVideo(files as any, data, this.onUploading.bind(this));
      message.success('Video has been uploaded');
      Router.push('/reels');
    } catch (error) {
      message.error('An error occurred, please try again!');
      this.setState({ uploading: false });
    }
  }

  render() {
    const { uploading, uploadPercentage } = this.state;
    return (
      <Layout>
        <Head>
          <title>Upload reels</title>
        </Head>
        <BreadcrumbComponent breadcrumbs={[{ title: 'Reels', href: '/reels' }, { title: 'Upload reels' }]} />
        <Page>
          <FormUploadReels
            submit={this.submit.bind(this)}
            beforeUpload={this.beforeUpload.bind(this)}
            uploading={uploading}
            uploadPercentage={uploadPercentage}
          />
        </Page>
      </Layout>
    );
  }
}

export default withPrivileges(UploadReels, [PRIVILEGES.REELS]);
