import { CKEditor } from '@ckeditor/ckeditor5-react';
import {
    ClassicEditor,
    Bold,
    Essentials,
    Italic,
    Paragraph,
    Image,
    ImageToolbar,
    ImageCaption,
    ImageStyle,
    LinkImage,
    ImageUpload,
    ImageInsert,
    ImageInsertViaUrl,
    ImageResize,
    Superscript,
    Subscript,
    FontSize,
    FontBackgroundColor,
    FontColor,
    Alignment,
    Link,
    ListProperties,
    Autoformat,
    Table,
    TableToolbar,
    BlockQuote,
    Indent,
    IndentBlock,
    TextTransformation,
    Strikethrough,
    Highlight,
    AdjacentListsSupport,
    Heading,
    TableProperties,
    TableCellProperties,
    TableColumnResize,
    ImageResizeEditing,
    ImageResizeHandles,
    ImageResizeButtons,
    ImageBlock,
    ImageInline,
    TableCaption,
} from 'ckeditor5';
import CustomUploadAdapter from '~/helpers/CustomeUploadAdapter';
import 'ckeditor5/ckeditor5.css';

interface Props {
    data?: any;
    onChange?: (data: string) => void;
    height?: string;
    openImage?: boolean;
}

function MyCkeditor({ data, onChange = (data = '') => {}, height = '200px', openImage = false }: Props) {
    function uploadPlugin(editor: any) {
        editor.plugins.get('FileRepository').createUploadAdapter = (loader: any) => {
            const a = new CustomUploadAdapter(loader);
            return a;
        };
    }

    const dt = openImage
        ? [
              'imageStyle:alignBlockLeft',
              'imageStyle:alignLeft',
              'imageStyle:side',
              'imageStyle:alignBlockLeft',
              'imageStyle:alignBlockRight',
              'imageStyle:alignCenter',
              'imageStyle:block',
              'imageStyle:inline',
              'toggleImageCaption',
              'imageTextAlternative',
              'linkImage',
              'resizeImage',
          ]
        : [];

    return (
        <div className="">
            <CKEditor
                editor={ClassicEditor}
                config={{
                    extraPlugins: [uploadPlugin],
                    plugins: [
                        Image,
                        ImageToolbar,
                        ImageCaption,
                        ImageStyle,
                        ImageResize,
                        ImageBlock,
                        ImageInline,
                        ImageResizeEditing,
                        ImageResizeButtons,
                        ImageResizeHandles,
                        LinkImage,
                        ImageUpload,
                        ImageInsert,
                        ImageInsertViaUrl,
                        Essentials,
                        Bold,
                        Italic,
                        Strikethrough,
                        Paragraph,
                        Superscript,
                        Subscript,
                        FontSize,
                        FontColor,
                        FontBackgroundColor,
                        Alignment,
                        Link,
                        ListProperties,
                        Table,
                        TableToolbar,
                        BlockQuote,
                        Indent,
                        IndentBlock,
                        Autoformat,
                        TextTransformation,
                        Highlight,
                        AdjacentListsSupport,
                        Heading,
                        TableProperties,
                        TableCellProperties,
                        TableColumnResize,
                        TableCaption,
                    ],
                    toolbar: [
                        'undo',
                        'redo',
                        '|',
                        'heading',
                        'bold',
                        'italic',
                        'Strikethrough',
                        'superscript',
                        'subscript',
                        '|',
                        'fontSize',
                        'fontcolor',
                        'FontBackgroundColor',
                        'highlight',
                        '|',
                        'Alignment',
                        'Link',
                        '|',
                        'bulletedList',
                        'numberedList',
                        'BlockQuote',
                        '|',
                        'insertImage',
                        'insertTable',
                        '|',
                        'outdent',
                        'indent',
                        '|',

                        ...dt,
                    ],
                    image: {
                        toolbar: [
                            {
                                name: 'style',
                                items: [
                                    'imageStyle:alignLeft',
                                    'imageStyle:side',
                                    'imageStyle:alignBlockLeft',
                                    'imageStyle:alignBlockRight',
                                    'imageStyle:alignCenter',
                                ],
                                defaultItem: 'imageStyle:alignLeft',
                            },
                            'imageStyle:block',
                            'imageStyle:inline',

                            'toggleImageCaption',
                            'imageTextAlternative',
                            'linkImage',
                            // 'ckboxImageEdit',
                            'resizeImage',
                            // 'imageStyle:edit',
                        ],
                        insert: {
                            integrations: ['upload', 'assetManager', 'url'],
                        },
                    },
                    table: {
                        contentToolbar: [
                            'tableColumn',
                            'tableRow',
                            'mergeTableCells',
                            'tableProperties',
                            'tableCellProperties',
                            'toggleTableCaption',
                        ],
                    },
                    list: {
                        properties: {
                            styles: true,
                            startIndex: true,
                            reversed: true,
                        },
                    },
                    typing: {
                        transformations: {
                            include: ['quotes', 'typography', { from: 'CKE', to: 'CKEditor' }],
                            remove: ['symbols', 'quotes', 'arrowLeft', 'arrowRight'],
                            extra: [
                                { from: ':)', to: '🙂' },
                                { from: ':+1:', to: '👍' },
                                { from: ':tada:', to: '🎉' },
                                { from: '->', to: '→' },
                                {
                                    from: /(^|\s)(")([^"]*)(")$/,
                                    to: [null, '«', null, '»'],
                                },
                                {
                                    from: /([.?!] )([a-z])$/,
                                    to: (matches) => [null, matches[1].toUpperCase()],
                                },
                            ],
                        },
                    },
                }}
                onChange={(event, editor) => {
                    const data = editor.getData();
                    onChange(data);
                }}
                data={!!data ? data : ''}
                onReady={(editor) => {
                    editor.editing.view.change((write) => {
                        write.setStyle('min-height', height, editor.editing.view.document.getRoot()!);
                    });
                }}
            />
        </div>
    );
}

export default MyCkeditor;
