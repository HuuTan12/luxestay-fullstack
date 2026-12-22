import { Client } from "@elastic/elasticsearch";
import { ELASTICSEARCH_NODE } from "../constants/app.constants.js";

const elasticClient = new Client({
    node:ELASTICSEARCH_NODE,
})

try {
    const info = await elasticClient.info();
    console.log(`✅ Kết nối Elasticsearch thành công: ${info.version.number}`);
} catch (error) {
    console.error("❌ Kết nối Elasticsearch thất bại:", error.message);
}

export default elasticClient