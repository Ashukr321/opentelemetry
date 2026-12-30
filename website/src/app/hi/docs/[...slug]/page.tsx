import {
    DocPage,
    docMetadata,
    docParams,
    type DocParams,
} from "@/components/doc-page";

export const dynamicParams = false;
export const generateStaticParams = docParams;
export const generateMetadata = (props: DocParams) => docMetadata(props, "hi");

export default function Page(props: DocParams) {
    return <DocPage {...props} lang="hi" />;
}
