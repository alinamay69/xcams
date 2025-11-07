import PageHeader from '@components/common/layout/page-header';
import PageTitle from '@components/common/page-title';
import { FormUploadReels } from '@components/videos/form-upload-reels';
import { reelsService } from '@services/reels.service';
import { message } from 'antd';
import Router from 'next/router';
import { PureComponent } from 'react';
import { connect } from 'react-redux';
import { IPerformer, IVideo } from 'src/interfaces';

import style from './index.module.less';

interface IFiles {
  fieldname: string;
  file: File;
}
interface IProps {
  performer: IPerformer;
}

class UploadReels extends PureComponent<IProps> {
  static layout = 'primary';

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
    const { performer } = this.props;
    const data = { ...payload, performerId: performer._id };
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
      Router.back();
    } catch (error) {
      message.error('An error occurred, please try again!');
      this.setState({ uploading: false });
    }
  }

  render() {
    const { uploading, uploadPercentage } = this.state;
    return (
      <div className={style['performer-reels-page']}>
        <PageTitle title="Upload reel" />
        <PageHeader title="Create new Reel" />
        <FormUploadReels
          submit={this.submit.bind(this)}
          beforeUpload={this.beforeUpload.bind(this)}
          uploading={uploading}
          uploadPercentage={uploadPercentage}
        />
      </div>
    );
  }
}

const mapStateToProps = (state) => ({
  performer: state.performer.current
});

export default connect(mapStateToProps)(UploadReels);
