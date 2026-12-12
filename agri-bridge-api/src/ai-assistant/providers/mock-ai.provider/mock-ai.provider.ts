
import { Injectable } from '@nestjs/common';

import {
  AiProvider,
  AiProviderRequest,
  AiProviderResponse,
} from '../../interfaces/ai-provider/ai-provider.interface';

@Injectable()
export class MockAiProvider implements AiProvider {
  async generateResponse(
    request: AiProviderRequest,
  ): Promise<AiProviderResponse> {
    const notices = {
      ENGLISH: [
        'This is a simulated AI response for development and testing.',
        'It is not professional agricultural advice.',
        'For serious crop diseases, pest outbreaks, or potential crop losses,',
        'please consult a qualified agricultural expert or extension worker.',
      ],
      AMHARIC: [
        'ይህ ለልማትና ለሙከራ የተዘጋጀ የማስመሰል AI ምላሽ ነው።',
        'ይህ ሙያዊ የግብርና ምክር አይደለም።',
        'ለከባድ የሰብል በሽታዎች፣ ለተባይ ወረርሽኞች ወይም ለሰብል ኪሳራ አደጋ፣',
        'ብቃት ያለውን የግብርና ባለሙያ ወይም የማስፋፊያ ሠራተኛ ያማክሩ።',
      ],
      AFAAN_OROMO: [
        'Kun deebii AI fakkeessaa misoomaa fi qorannoof qophaa’eedha.',
        'Gorsa ogummaa qonnaa miti.',
        'Dhukkuba biqiltootaa cimaa, weerara ilbiisotaa ykn miidhaa oomishaaf,',
        'ogeessa qonnaa ykn hojjetaa tajaajila gorsa qonnaa mariisisaa.',
      ],
      TIGRINYA: [
        'እዚ ንምምዕባልን ንፈተናን ዝተዳለወ ምስሉይ መልሲ AI እዩ።',
        'ሞያዊ ምኽሪ ሕርሻ ኣይኮነን።',
        'ንኸቢድ ሕማማት ዝራእቲ፣ ወራር ባልዓት ወይ ናይ ዝራእቲ ክሳራ ሓደጋ፣',
        'ብቑዕ ክኢላ ሕርሻ ወይ ናይ ምስፍሕፋሕ ሰራሕተኛ ኣማኽሩ።',
      ],
    };

    const languageNotice = notices[request.language];

    return {
      answer: [
        `Development AI response for ${request.cropName ?? 'your crop'} in ${request.region ?? 'your area'}.`,
        '',
        `Your question: ${request.question}`,
        '',
        ...languageNotice,
      ].join('\n'),
      provider: 'mock',
      model: 'development-mock-v1',
      isSimulated: true,
    };
  }
}
