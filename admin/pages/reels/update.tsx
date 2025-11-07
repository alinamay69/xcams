import withPrivileges from '@components/auth/privileges';
import { BreadcrumbComponent } from '@components/common';
import Loader from '@components/common/base/loader';
import Page from '@components/common/layout/page';
import { FormUploadReels } from '@components/reels/form-upload-video-reels';
import { PRIVILEGES } from '@lib/utils';
import { reelsService } from '@services/reels.service';
import { Layout, message } from 'antd';
import Head from 'next/head';
import Router from 'next/router';
import { PureComponent } from 'react';
import { IVideo } from 'src/interfaces';

interface IProps {
  id: string;
}

interface IFiles {
  fieldname: string;
  file: File;
}

class VideoUpdate extends PureComponent<IProps> {
  static async getInitialProps(ctx) {
    return ctx.query;
  }

  state = {
    fetching: true,
    uploading: false,
    uploadPercentage: 0,
    video: {} as IVideo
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

  async componentDidMount() {
    const { id } = this.props;
    try {
      const resp = await reelsService.findById(id);
      this.setState({ video: resp.data });
    } catch (e) {
      message.error('Video not found!');
    } finally {
      this.setState({ fetching: false });
    }
  }

  onUploading(resp: any) {
    this.setState({ uploadPercentage: resp.percentage });
  }

  beforeUpload(file: File, field: string) {
    this._files[field] = file;
  }

  async submit(payload: IVideo) {
    const data = { ...payload };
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
    const { video } = this.state;
    try {
      await reelsService.update(video._id, files, data, this.onUploading.bind(this));
      message.success('Video has been uploaded');
      // TODO - process for response data?
      Router.push('/reels');
    } catch (error) {
      message.error('An error occurred, please try again!');
      this.setState({ uploading: false });
    }
  }

  render() {
    const {
      video, uploading, fetching, uploadPercentage
    } = this.state;
    return (
      <Layout>
        <Head>
          <title>Edit Reels</title>
        </Head>
        <BreadcrumbComponent
          breadcrumbs={[{ title: 'Reels', href: '/reels' }, { title: 'Edit reels' }]}
        />
        <Page>
          {fetching ? (
            <Loader />
          ) : (
            <FormUploadReels video={video} submit={this.submit.bind(this)} uploading={uploading} beforeUpload={this.beforeUpload.bind(this)} uploadPercentage={uploadPercentage} />
          )}
        </Page>
      </Layout>
    );
  }
}

export default withPrivileges(VideoUpdate, [PRIVILEGES.REELS]);
