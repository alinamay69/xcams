import {
  HomeOutlined, InboxOutlined, TeamOutlined, UserOutlined,
  YoutubeOutlined
} from '@ant-design/icons';

export default function BottomNavbar() {
  return (
    <div className="bottom-navbar">
      <div className="nav-item">
        <HomeOutlined />
        <span className="item-name active">
          Home
        </span>
      </div>
      <div className="nav-item">
        <TeamOutlined />
        <span className="item-name active">
          Friend
        </span>
      </div>
      <div className="nav-item">
        <YoutubeOutlined />
        <span className="item-name active">
          Create
        </span>
      </div>
      <div className="nav-item">
        <InboxOutlined />
        <span className="item-name active">
          Inbox
        </span>
      </div>
      <div className="nav-item">
        <UserOutlined />
        <span className="item-name active">
          Profile
        </span>
      </div>
    </div>
  );
}
