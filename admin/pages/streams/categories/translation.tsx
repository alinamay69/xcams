import { HomeOutlined } from '@ant-design/icons';
import withPrivileges from '@components/auth/privileges';
import Page from '@components/common/layout/page';
import TranslationForm from '@components/translation/translation-form';
import { PRIVILEGES } from '@lib/utils';
import { categoryService } from '@services/category-service';
import { Breadcrumb } from 'antd';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

function StreamCategoryTranslateUpdate() {
  const [item, setItem] = useState(null);
  const router = useRouter();

  const loadItem = async () => {
    try {
      const id = router.query.id as string;
      const resp = await categoryService.findById(id);
      setItem(resp.data);
    } catch {
      // router.push('/menu');
    }
  };

  const rows = [{
    field: 'name',
    props: {
      name: 'name',
      label: 'Name',
      rules: [{ required: true, message: 'Please input name!' }]
    },
    editable: true
  }];

  useEffect(() => {
    loadItem();
  }, []);

  return (
    <>
      <Head>
        <title>Update Category</title>
      </Head>
      <div style={{ marginBottom: '16px' }}>
        <Breadcrumb>
          <Breadcrumb.Item href="/">
            <HomeOutlined />
          </Breadcrumb.Item>
          <Breadcrumb.Item href="/streams/category">
            <span>Categories</span>
          </Breadcrumb.Item>
          <Breadcrumb.Item>{item?.title}</Breadcrumb.Item>
          <Breadcrumb.Item>Translation</Breadcrumb.Item>
        </Breadcrumb>
      </div>

      <Page>
        <h1>{item?.title}</h1>
        {item && (
          <TranslationForm item={item} rows={rows} itemType="category" />
        )}

      </Page>
    </>
  );
}

export default withPrivileges(StreamCategoryTranslateUpdate, [PRIVILEGES.STREAM_CATEGORIES]);
