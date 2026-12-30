import { MessagePage } from "@/components/message-page";

export default function NotFound() {
    return (
        <MessagePage
            title="Page not found · पेज नहीं मिला"
            text="This topic does not exist, or it has moved. यह विषय मौजूद नहीं है, या इसकी जगह बदल गई है।"
        />
    );
}
