/* eslint-disable react/require-default-props */
import { customVideoService } from '@services/custom-video.service';
import { Select } from 'antd';
import { sortBy } from 'lodash';
import { PureComponent } from 'react';

const { Option } = Select;

interface IProps {
  placeholder?: string;
  style?: Record<string, string>;
  onSelect: Function;
  disabled?: boolean;
  performerId?: string;
  query?: any;
}

export class SelectCustomVideoDropdown extends PureComponent<IProps> {
  _initalData = [];

  state = {
    data: [] as any,
    value: undefined
  };

  componentDidMount() {
    this.loadCustomVideo();
  }

  handleSearch = (value) => {
    const q = value.toLowerCase();
    const filtered = this._initalData.filter((p) => p.title.includes(q) || (p.title || '').toLowerCase().includes(q));
    this.setState({ data: filtered });
  };

  async loadCustomVideo(q = '') {
    const { query, performerId } = this.props;
    const resp = await customVideoService.userSearch({
      performerId, limit: 100, q, ...query
    });
    this._initalData = sortBy(resp.data.data, (i) => i.username);

    this.setState({
      data: [...this._initalData]
    });
  }

  render() {
    const {
      disabled, placeholder, style, onSelect
    } = this.props;
    const { value, data } = this.state;
    return (
      <Select
        showSearch
        value={value}
        placeholder={placeholder}
        style={style}
        defaultActiveFirstOption={false}
        showArrow
        filterOption={false}
        onSearch={this.handleSearch}
        onChange={onSelect.bind(this)}
        notFoundContent={null}
        defaultValue={null}
        disabled={disabled}
        allowClear
      >
        {data.map((item) => (
          <Option key={item._id} value={item._id}>
            <span>
              <strong>{item.title}</strong>
            </span>
          </Option>
        ))}
      </Select>
    );
  }
}
