/* eslint-disable no-prototype-builtins */

// import {
//   createComment, deleteComment, getComments, moreComment
// } from '@redux/comment/actions';
// import { updateBalance } from '@redux/user/actions';
// import { getRelated } from '@redux/video/actions';
import { PureComponent } from 'react';
import { connect } from 'react-redux';
import { IUser } from 'src/interfaces';

import { CommentFormReels } from './comment-from-reels';
import { ListComments } from './list-comments';

interface IProps {
  reels: any;
  user: IUser;
  commentMapping: any;
  comment: any;
  createComment: Function;
  deleteComment: Function;
  getComments: Function;
  onCommentAdd: (newCommentCount: number) => void;
}
class CommentWrapper extends PureComponent<IProps> {
  state = {
    itemPerPage: 24
  };

  componentDidMount(): void {
    // this.loadComments();
  }

  async onSubmitComment(values: any) {
    const { createComment: handleComment, reels, onCommentAdd } = this.props;
    handleComment(values);

    const updatedCommentCount = (this.props.commentMapping[reels._id]?.items?.length || 0) + 1;
    if (onCommentAdd) {
      onCommentAdd(updatedCommentCount); // Cập nhật số lượng bình luận mới
    }
  }

  loadComments() {
    const { getComments: handleGetComments, reels } = this.props;
    const { itemPerPage } = this.state;
    this.setState(
      () => {
        handleGetComments({
          objectId: reels._id,
          objectType: 'video',
          limit: itemPerPage,
          offset: 0
        });
      }
    );
  }

  async deleteComment(item) {
    const { deleteComment: handleDeleteComment } = this.props;
    if (!window.confirm('Are you sure to remove this comment?')) return;
    handleDeleteComment(item);
    this.loadComments();
  }

  render() {
    const {
      reels, user, commentMapping, comment
    } = this.props;

    const { requesting: commenting } = comment;
    const fetchingComment = commentMapping.hasOwnProperty(reels._id) ? commentMapping[reels._id].requesting : false;
    const comments = commentMapping.hasOwnProperty(reels._id) ? commentMapping[reels._id].items : [];

    return (
      <>
        <CommentFormReels
          objectId={reels?._id}
          objectType="video"
          onSubmit={this.onSubmitComment.bind(this)}
          creator={user}
          requesting={commenting}
        />
        <ListComments
          // reelsOnerId={reels.createdBy}
          key={`list_comments_${reels?._id}_${comments.length}`}
          requesting={fetchingComment}
          comments={comments}
          onDelete={this.deleteComment.bind(this)}
          user={user}
          canReply
        />
      </>
    );
  }
}
const mapStates = (state: any) => {
  const { commentMapping, comment } = state.comment;
  return {
    commentMapping,
    comment,
    user: { ...state.user.current }
  };
};

// const mapDispatch = {
//   getRelated,
//   getComments,
//   moreComment,
//   createComment,
//   deleteComment,
//   updateBalance
// };

export default connect(mapStates)(CommentWrapper);
